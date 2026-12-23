import { schema, OutputType } from "./unsubscribe_POST.schema";
import superjson from "superjson";
import { getServerUserSession } from "../../../helpers/getServerUserSession";
import { deletePushSubscription } from "../../../helpers/pushSubscriptions";
import { NotAuthenticatedError } from "../../../helpers/getSetServerSession";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    
    const text = await request.text();
    const json = text ? superjson.parse(text) : {};
    const { endpoint } = schema.parse(json);

    await deletePushSubscription(endpoint, user.id);

    return new Response(
      superjson.stringify({ success: true } satisfies OutputType)
    );
  } catch (error) {
    if (error instanceof NotAuthenticatedError) {
      return new Response(superjson.stringify({ error: "Unauthorized" }), {
        status: 401,
      });
    }
    
    return new Response(
      superjson.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 400 }
    );
  }
}