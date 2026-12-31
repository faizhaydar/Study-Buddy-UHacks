import { getAgendas, pickNext } from "../../../lib/agenda";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const token = process.env.DEVICE_TOKEN;
  if (!token || request.headers.get("authorization") !== `Bearer ${token}`) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  return Response.json(pickNext(await getAgendas()));
}
