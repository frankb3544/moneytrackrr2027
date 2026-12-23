import { schema, OutputType } from "./export_POST.schema";
import superjson from "superjson";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";
import { planAccess } from "../../helpers/planAccess";
import PdfPrinter from "pdfmake";
import type { TDocumentDefinitions } from "pdfmake/interfaces";
import { format } from "date-fns";
import {
  BudgetData,
  PriceHistoryMap,
  UserMeta,
  ExportMeta,
  buildSpendingBreakdown,
  buildInsightData,
  calcSubscriptionAgeMonths,
  buildCsvInsightSection,
} from "../../helpers/exportHelpers";

// Define fonts for pdfmake
const fonts = {
  Roboto: {
    normal: "fonts/Roboto-Regular.ttf",
    bold: "fonts/Roboto-Medium.ttf",
    italics: "fonts/Roboto-Italic.ttf",
    bolditalics: "fonts/Roboto-MediumItalic.ttf",
  },
};

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const json = superjson.parse(await request.text());
    const { format: exportFormat, contentTypes, filters } = schema.parse(json);

    // Enforce plan access for dataExport feature
    const exportFeature: "dataExport" = "dataExport";
    if (!planAccess.hasFeature(user.plan, exportFeature)) {
      console.error(`Plan access denied: user ${user.id} on ${user.plan} plan requires ${planAccess.requiredPlanFor(exportFeature)} for ${exportFeature}.`);
      return new Response(
        superjson.stringify({
          error: planAccess.PLAN_ERROR_CODE,
          message: planAccess.planUpgradeMessage(exportFeature),
          requiredPlan: planAccess.requiredPlanFor(exportFeature),
          feature: exportFeature,
        }),
        { status: 403 }
      );
    }

    // Enforce plan access for advancedExport feature if format is pdf
    if (exportFormat === "pdf") {
      const advancedExportFeature: "advancedExport" = "advancedExport";
      if (!planAccess.hasFeature(user.plan, advancedExportFeature)) {
        console.error(`Plan access denied: user ${user.id} on ${user.plan} plan requires ${planAccess.requiredPlanFor(advancedExportFeature)} for ${advancedExportFeature}.`);
        return new Response(
          superjson.stringify({
            error: planAccess.PLAN_ERROR_CODE,
            message: planAccess.planUpgradeMessage(advancedExportFeature),
            requiredPlan: planAccess.requiredPlanFor(advancedExportFeature),
            feature: advancedExportFeature,
          }),
          { status: 403 }
        );
      }
    }

    // Fetch all subscriptions for the user with optional filters
    let query = db
      .selectFrom("subscriptions")
      .selectAll()
      .where("userId", "=", user.id);

    if (filters?.status && filters.status.length > 0) {
      query = query.where("status", "in", filters.status);
    }

    if (filters?.categories && filters.categories.length > 0) {
      query = query.where("category", "in", filters.categories);
    }

    const subscriptions = await query.orderBy("name", "asc").execute();

    // Fetch price history for all subscriptions
    const subscriptionIds = subscriptions.map((s) => s.id);
    let priceHistoryMap: PriceHistoryMap = new Map();
    if (subscriptionIds.length > 0) {
      const priceHistoryRows = await db
        .selectFrom("subscriptionPriceHistory")
        .select(["subscriptionId", "amount", "recordedAt"])
        .where("subscriptionId", "in", subscriptionIds)
        .orderBy("subscriptionId", "asc")
        .orderBy("recordedAt", "asc")
        .execute();

      for (const row of priceHistoryRows) {
        const existing = priceHistoryMap.get(row.subscriptionId) ?? [];
        existing.push({
          amount: Number(row.amount),
          recordedAt: new Date(row.recordedAt ?? new Date()),
        });
        priceHistoryMap.set(row.subscriptionId, existing);
      }
    }

    // Fetch user metadata (displayName, email)
    const userRecord = await db
      .selectFrom("users")
      .select(["displayName", "email", "monthlyBudget", "budgetAlertThreshold"])
      .where("id", "=", user.id)
      .executeTakeFirst();

    if (!userRecord) {
      return new Response(
        superjson.stringify({ error: "User not found" }),
        { status: 404 }
      );
    }

    const userMeta: UserMeta = {
      displayName: userRecord.displayName,
      email: userRecord.email,
    };

    // Fetch budget if needed
    let budgetData: BudgetData | null = null;
    if (contentTypes.includes("budget") || contentTypes.includes("insights")) {
      budgetData = {
        monthlyBudget: userRecord.monthlyBudget ? Number(userRecord.monthlyBudget) : null,
        budgetAlertThreshold: userRecord.budgetAlertThreshold,
      };
    }

    const dateStr = format(new Date(), "yyyy-MM-dd");
    const filename = `subscriptions_export_${dateStr}.${exportFormat === "json" ? "json" : exportFormat}`;
    const exportMeta: ExportMeta = {
      exportVersion: "2.0",
      exportedBy: userMeta,
      exportedAt: new Date().toISOString(),
      totalRecords: subscriptions.length,
    };

    // =====================
    // CSV Export
    // =====================
    if (exportFormat === "csv") {
      const lines: string[] = [];

      // Metadata header rows
      lines.push(`"Exported by:","${userMeta.displayName} <${userMeta.email}>"`);
      lines.push(`"Export Date:","${format(new Date(), "PPP")}"`);
      lines.push(`"Total Records:","${subscriptions.length}"`);
      lines.push("");

      if (contentTypes.includes("subscriptions")) {
        const headers = [
          "Name",
          "Category",
          "Frequency",
          "Monthly Amount",
          "Yearly Amount",
          "Status",
          "Start Date",
          "Cancelled Date",
          "Subscription Age (months)",
          "Next Charge Date",
        ];
        lines.push(headers.join(","));

        for (const sub of subscriptions) {
          const ageMonths = calcSubscriptionAgeMonths(sub);
          const row = [
            sub.name,
            sub.category || "Uncategorized",
            sub.billingFrequency || "Unknown",
            sub.avgMonthlyAmount ? Number(sub.avgMonthlyAmount).toFixed(2) : "0.00",
            sub.totalYearlyAmount ? Number(sub.totalYearlyAmount).toFixed(2) : "0.00",
            sub.status === "active" ? "Active" : sub.status === "paused" ? "Paused" : "Cancelled",
            sub.startDate ? format(new Date(sub.startDate), "yyyy-MM-dd") : "",
            sub.cancelledAt ? format(new Date(sub.cancelledAt), "yyyy-MM-dd") : "",
            ageMonths !== null ? String(ageMonths) : "",
            sub.nextExpectedCharge ? format(new Date(sub.nextExpectedCharge), "yyyy-MM-dd") : "",
          ];
          lines.push(row.map((cell) => `"${cell}"`).join(","));
        }
      }

      if (contentTypes.includes("budget") && budgetData) {
        lines.push("");
        lines.push('"Budget Summary"');
        lines.push(
          `"Monthly Budget","${budgetData.monthlyBudget !== null ? `$${budgetData.monthlyBudget.toFixed(2)}` : "Not set"}"`
        );
        lines.push(
          `"Alert Threshold","${budgetData.budgetAlertThreshold !== null ? `${budgetData.budgetAlertThreshold}%` : "Not set"}"`
        );
      }

      if (contentTypes.includes("insights")) {
        const insight = buildInsightData(subscriptions, budgetData);
        lines.push(...buildCsvInsightSection(insight));
      }

      if (contentTypes.includes("spending_breakdown")) {
        const breakdown = buildSpendingBreakdown(subscriptions);
        lines.push("");
        lines.push('"Spending Breakdown by Category"');
        lines.push('"Category","Monthly Amount","Subscription Count"');
        for (const item of breakdown) {
          lines.push(`"${item.category}","$${item.amount.toFixed(2)}","${item.count}"`);
        }
      }

      // Price history section
      const allPriceHistoryEntries: Array<{
        name: string;
        amount: number;
        recordedAt: Date;
      }> = [];
      for (const sub of subscriptions) {
        const history = priceHistoryMap.get(sub.id) ?? [];
        for (const entry of history) {
          allPriceHistoryEntries.push({
            name: sub.name,
            amount: entry.amount,
            recordedAt: entry.recordedAt,
          });
        }
      }

      if (allPriceHistoryEntries.length > 0) {
        lines.push("");
        lines.push('"Price History"');
        lines.push('"Subscription Name","Amount","Recorded Date"');
        for (const entry of allPriceHistoryEntries) {
          lines.push(
            `"${entry.name}","$${entry.amount.toFixed(2)}","${format(entry.recordedAt, "yyyy-MM-dd")}"`
          );
        }
      }

      const csvContent = lines.join("\n");

      return new Response(
        superjson.stringify({
          data: Buffer.from(csvContent).toString("base64"),
          filename,
          mimeType: "text/csv",
        } satisfies OutputType)
      );
    }

    // =====================
    // JSON Export
    // =====================
    if (exportFormat === "json") {
      const output: Record<string, unknown> = {
        metadata: exportMeta,
        filters: {
          status: filters?.status ?? ["active", "paused", "cancelled"],
          categories: filters?.categories ?? "all",
        },
      };

      if (contentTypes.includes("subscriptions")) {
        output.subscriptions = subscriptions.map((sub) => ({
          id: sub.id,
          name: sub.name,
          category: sub.category || null,
          billingFrequency: sub.billingFrequency || null,
          avgMonthlyAmount: sub.avgMonthlyAmount ? Number(sub.avgMonthlyAmount) : null,
          totalYearlyAmount: sub.totalYearlyAmount ? Number(sub.totalYearlyAmount) : null,
          status: sub.status,
          startDate: sub.startDate ? new Date(sub.startDate).toISOString() : null,
          cancelledAt: sub.cancelledAt ? new Date(sub.cancelledAt).toISOString() : null,
          createdAt: sub.createdAt ? new Date(sub.createdAt).toISOString() : null,
          nextExpectedCharge: sub.nextExpectedCharge
            ? new Date(sub.nextExpectedCharge).toISOString()
            : null,
          subscriptionAgeMonths: calcSubscriptionAgeMonths(sub),
          notes: sub.notes,
          priceHistory: (priceHistoryMap.get(sub.id) ?? []).map((entry) => ({
            amount: entry.amount,
            recordedAt: entry.recordedAt.toISOString(),
          })),
        }));
      }

      if (contentTypes.includes("budget") && budgetData) {
        output.budget = budgetData;
      }

      if (contentTypes.includes("insights")) {
        const insight = buildInsightData(subscriptions, budgetData);
        output.insights = {
          totalMonthly: insight.totalMonthly,
          totalYearly: insight.totalYearly,
          activeCount: insight.activeCount,
          pausedCount: insight.pausedCount,
          cancelledCount: insight.cancelledCount,
          budgetUsagePercent: insight.budgetUsagePercent,
          averageCostPerSubscription: insight.averageCostPerSubscription,
          projectedAnnualSpend: insight.projectedAnnualSpend,
          topFiveExpensive: insight.topFiveExpensive,
          recentlyAdded: insight.recentlyAdded.map((r) => ({
            name: r.name,
            createdAt: r.createdAt.toISOString(),
          })),
          recentlyCancelled: insight.recentlyCancelled.map((r) => ({
            name: r.name,
            cancelledAt: r.cancelledAt.toISOString(),
          })),
        };
      }

      if (contentTypes.includes("spending_breakdown")) {
        output.spendingBreakdown = buildSpendingBreakdown(subscriptions);
      }

      const jsonStr = JSON.stringify(output, null, 2);

      return new Response(
        superjson.stringify({
          data: Buffer.from(jsonStr).toString("base64"),
          filename,
          mimeType: "application/json",
        } satisfies OutputType)
      );
    }

    // =====================
    // PDF Export
    // =====================
    const printer = new PdfPrinter(fonts);

    const insight = buildInsightData(subscriptions, budgetData);

    // Helper to create a horizontal divider line
    const divider = {
      canvas: [
        {
          type: "line",
          x1: 0,
          y1: 0,
          x2: 515,
          y2: 0,
          lineWidth: 1,
          lineColor: "#e5e7eb",
        },
      ],
      margin: [0, 10, 0, 16],
    };

    const contentSections: unknown[] = [
      // ---- Page 1: Summary Dashboard ----
      {
        columns: [
          {
            stack: [
              { text: "Subscription Report", style: "header" },
              {
                text: `${userMeta.displayName} · ${format(new Date(), "PPP")}`,
                style: "subheader",
              },
            ],
          },
        ],
        margin: [0, 0, 0, 16],
      },

      // Key stats grid (2 columns × 3 rows)
      {
        columns: [
          {
            stack: [
              { text: "Total Monthly", style: "statLabel" },
              {
                text: `$${insight.totalMonthly.toFixed(2)}`,
                style: "statValue",
              },
            ],
            width: "*",
          },
          {
            stack: [
              { text: "Total Yearly", style: "statLabel" },
              {
                text: `$${insight.totalYearly.toFixed(2)}`,
                style: "statValue",
              },
            ],
            width: "*",
          },
          {
            stack: [
              { text: "Active", style: "statLabel" },
              { text: String(insight.activeCount), style: "statValueGreen" },
            ],
            width: "*",
          },
        ],
        margin: [0, 0, 0, 12],
      },
      {
        columns: [
          {
            stack: [
              { text: "Paused", style: "statLabel" },
              { text: String(insight.pausedCount), style: "statValueAmber" },
            ],
            width: "*",
          },
          {
            stack: [
              { text: "Budget Usage", style: "statLabel" },
              {
                text:
                  insight.budgetUsagePercent !== null
                    ? `${insight.budgetUsagePercent.toFixed(1)}%`
                    : "N/A",
                style: "statValue",
              },
            ],
            width: "*",
          },
          {
            stack: [
              { text: "Projected Annual", style: "statLabel" },
              {
                text: `$${insight.projectedAnnualSpend.toFixed(2)}`,
                style: "statValue",
              },
            ],
            width: "*",
          },
        ],
        margin: [0, 0, 0, 20],
      },

      divider,
    ];

    // ---- Subscriptions Table ----
    if (contentTypes.includes("subscriptions")) {
      contentSections.push({ text: "Subscriptions", style: "sectionHeader" });
      contentSections.push({
        table: {
          headerRows: 1,
          widths: ["*", "auto", "auto", "auto", "auto", "auto"],
          body: [
            [
              { text: "Name", style: "tableHeader" },
              { text: "Category", style: "tableHeader" },
              { text: "Frequency", style: "tableHeader" },
              { text: "Monthly", style: "tableHeader" },
              { text: "Start Date", style: "tableHeader" },
              { text: "Status", style: "tableHeader" },
            ],
            ...subscriptions.map((sub) => {
              const ageMonths = calcSubscriptionAgeMonths(sub);
              const nameCell =
                ageMonths !== null
                  ? `${sub.name} (${ageMonths}mo)`
                  : sub.name;
              const statusColor =
                sub.status === "active"
                  ? "#22c55e"
                  : sub.status === "paused"
                  ? "#f59e0b"
                  : "#ef4444";
              const statusLabel =
                sub.status === "active"
                  ? "Active"
                  : sub.status === "paused"
                  ? "Paused"
                  : "Cancelled";
              return [
                nameCell,
                sub.category || "-",
                sub.billingFrequency || "-",
                `$${Number(sub.avgMonthlyAmount || 0).toFixed(2)}`,
                sub.startDate ? format(new Date(sub.startDate), "yyyy-MM-dd") : "-",
                { text: statusLabel, color: statusColor },
              ];
            }),
          ],
        },
        margin: [0, 0, 0, 16],
      });
      contentSections.push(divider);
    }

    // ---- Budget Summary ----
    if (contentTypes.includes("budget") && budgetData) {
      contentSections.push({ text: "Budget Summary", style: "sectionHeader" });
      contentSections.push({
        ul: [
          `Monthly Budget: ${
            budgetData.monthlyBudget !== null
              ? `$${budgetData.monthlyBudget.toFixed(2)}`
              : "Not set"
          }`,
          `Alert Threshold: ${
            budgetData.budgetAlertThreshold !== null
              ? `${budgetData.budgetAlertThreshold}%`
              : "Not set"
          }`,
        ],
        margin: [0, 0, 0, 16],
      });
      contentSections.push(divider);
    }

    // ---- Insights ----
    if (contentTypes.includes("insights")) {
      contentSections.push({ text: "Insights", style: "sectionHeader" });

      const insightItems = [
        `Total Monthly Spend: $${insight.totalMonthly.toFixed(2)}`,
        `Total Yearly Spend: $${insight.totalYearly.toFixed(2)}`,
        `Active Subscriptions: ${insight.activeCount}`,
        `Paused Subscriptions: ${insight.pausedCount}`,
        `Cancelled Subscriptions: ${insight.cancelledCount}`,
        `Average Cost Per Active Subscription: ${
          insight.averageCostPerSubscription !== null
            ? `$${insight.averageCostPerSubscription.toFixed(2)}`
            : "N/A"
        }`,
        `Projected Annual Spend: $${insight.projectedAnnualSpend.toFixed(2)}`,
      ];
      if (insight.budgetUsagePercent !== null) {
        insightItems.push(`Budget Usage: ${insight.budgetUsagePercent.toFixed(1)}%`);
      }
      contentSections.push({ ul: insightItems, margin: [0, 0, 0, 16] });

      // Top 5 most expensive
      if (insight.topFiveExpensive.length > 0) {
        contentSections.push({
          text: "Top 5 Most Expensive",
          style: "subsectionHeader",
        });
        contentSections.push({
          table: {
            headerRows: 1,
            widths: ["*", "auto"],
            body: [
              [
                { text: "Name", style: "tableHeader" },
                { text: "Monthly Amount", style: "tableHeader" },
              ],
              ...insight.topFiveExpensive.map((item) => [
                item.name,
                `$${item.monthlyAmount.toFixed(2)}`,
              ]),
            ],
          },
          margin: [0, 0, 0, 16],
        });
      }

      // Recently added
      if (insight.recentlyAdded.length > 0) {
        contentSections.push({
          text: "Recently Added (last 30 days)",
          style: "subsectionHeader",
        });
        contentSections.push({
          ul: insight.recentlyAdded.map(
            (r) => `${r.name} — added ${format(r.createdAt, "yyyy-MM-dd")}`
          ),
          margin: [0, 0, 0, 12],
        });
      }

      // Recently cancelled
      if (insight.recentlyCancelled.length > 0) {
        contentSections.push({
          text: "Recently Cancelled (last 30 days)",
          style: "subsectionHeader",
        });
        contentSections.push({
          ul: insight.recentlyCancelled.map(
            (r) => `${r.name} — cancelled ${format(r.cancelledAt, "yyyy-MM-dd")}`
          ),
          margin: [0, 0, 0, 16],
        });
      }

      contentSections.push(divider);
    }

    // ---- Spending Breakdown ----
    if (contentTypes.includes("spending_breakdown")) {
      const breakdown = buildSpendingBreakdown(subscriptions);
      contentSections.push({
        text: "Spending Breakdown by Category",
        style: "sectionHeader",
      });
      contentSections.push({
        table: {
          headerRows: 1,
          widths: ["*", "auto", "auto"],
          body: [
            [
              { text: "Category", style: "tableHeader" },
              { text: "Monthly Amount", style: "tableHeader" },
              { text: "Count", style: "tableHeader" },
            ],
            ...breakdown.map((item) => [
              item.category,
              `$${item.amount.toFixed(2)}`,
              String(item.count),
            ]),
          ],
        },
        margin: [0, 0, 0, 16],
      });
      contentSections.push(divider);
    }

    // ---- Price Changes Section ----
    const priceChangeSections: Array<{
      subName: string;
      oldAmount: number;
      newAmount: number;
      date: Date;
    }> = [];

    for (const sub of subscriptions) {
      const history = priceHistoryMap.get(sub.id) ?? [];
      // Produce pairs: (history[i], history[i+1]) representing a price change
      for (let i = 0; i < history.length - 1; i++) {
        priceChangeSections.push({
          subName: sub.name,
          oldAmount: history[i].amount,
          newAmount: history[i + 1].amount,
          date: history[i + 1].recordedAt,
        });
      }
    }

    if (priceChangeSections.length > 0) {
      contentSections.push({ text: "Price Changes", style: "sectionHeader" });
      contentSections.push({
        table: {
          headerRows: 1,
          widths: ["*", "auto", "auto", "auto"],
          body: [
            [
              { text: "Subscription", style: "tableHeader" },
              { text: "Old Price", style: "tableHeader" },
              { text: "New Price", style: "tableHeader" },
              { text: "Date", style: "tableHeader" },
            ],
            ...priceChangeSections.map((pc) => [
              pc.subName,
              `$${pc.oldAmount.toFixed(2)}`,
              `$${pc.newAmount.toFixed(2)}`,
              format(pc.date, "yyyy-MM-dd"),
            ]),
          ],
        },
        margin: [0, 0, 0, 16],
      });
    }

    const docDefinition = {
      content: contentSections,
      footer: (currentPage: number, pageCount: number) => ({
        text: `Page ${currentPage} of ${pageCount}`,
        alignment: "right",
        margin: [0, 0, 40, 0],
        fontSize: 9,
        color: "#9ca3af",
      }),
      styles: {
        header: {
          fontSize: 22,
          bold: true,
          margin: [0, 0, 0, 4],
        },
        subheader: {
          fontSize: 11,
          color: "#6b7280",
          margin: [0, 0, 0, 8],
        },
        sectionHeader: {
          fontSize: 16,
          bold: true,
          margin: [0, 0, 0, 10],
        },
        subsectionHeader: {
          fontSize: 13,
          bold: true,
          margin: [0, 8, 0, 8],
        },
        tableHeader: {
          bold: true,
          fontSize: 11,
          color: "#111827",
          fillColor: "#f3f4f6",
        },
        statLabel: {
          fontSize: 10,
          color: "#6b7280",
          margin: [0, 0, 0, 2],
        },
        statValue: {
          fontSize: 18,
          bold: true,
          color: "#111827",
          margin: [0, 0, 0, 0],
        },
        statValueGreen: {
          fontSize: 18,
          bold: true,
          color: "#22c55e",
          margin: [0, 0, 0, 0],
        },
        statValueAmber: {
          fontSize: 18,
          bold: true,
          color: "#f59e0b",
          margin: [0, 0, 0, 0],
        },
      },
      defaultStyle: {
        font: "Roboto",
        fontSize: 10,
      },
    };

    const pdfDoc = printer.createPdfKitDocument(
      docDefinition as unknown as TDocumentDefinitions
    );

    const chunks: Uint8Array[] = [];
    const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
      pdfDoc.on("data", (chunk) => chunks.push(chunk));
      pdfDoc.on("end", () => resolve(Buffer.concat(chunks)));
      pdfDoc.on("error", reject);
      pdfDoc.end();
    });

    return new Response(
      superjson.stringify({
        data: pdfBuffer.toString("base64"),
        filename,
        mimeType: "application/pdf",
      } satisfies OutputType)
    );
  } catch (error) {
    console.error("Export error:", error);
    return new Response(
      superjson.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 400 }
    );
  }
}