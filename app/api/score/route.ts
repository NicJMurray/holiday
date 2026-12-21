import { rankTrips, MAX_TRIPS, PROFILE_FORMAT } from "@/lib/atlas.mjs";

const MAX_BYTES = 256_000;
const headers = { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" };

export function GET() {
  return Response.json({
    name: "Weekend Atlas scoring",
    method: "POST",
    body: {profile: "Export from the For your AI tab. Format "+PROFILE_FORMAT, holidays: "Array of 1–"+MAX_TRIPS+" trip objects"},
    example_holiday: {destination:"Lisbon", country:"Portugal", departure_date:"2027-05-13", return_date:"2027-05-17",
      airport:"LGW", return_airfare_gbp:58, flight_duration_hours:2.75,
      outbound_departure:"19:00", outbound_arrival:"21:45", return_departure:"17:00", return_arrival:"19:45",
      annual_leave_days:2, usable_days:3.6},
    data: "Stateless scoring. The exported profile is supplied on each request."
  }, {headers});
}

export function OPTIONS() {
  return new Response(null, {status:204, headers:{...headers,
    "Access-Control-Allow-Methods":"GET, POST, OPTIONS",
    "Access-Control-Allow-Headers":"Content-Type"}});
}

export async function POST(request:Request) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return Response.json({error:"Use Content-Type: application/json."},{status:415,headers});
  }
  const stream = request.body?.getReader();
  if (!stream) return Response.json({error:"Send a JSON request body."},{status:400,headers});
  try {
    let size = 0;
    let body = "";
    const decoder = new TextDecoder();
    for (;;) {
      const {done,value} = await stream.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await stream.cancel();
        return Response.json({error:"Request exceeds 256 KB."},{status:413,headers});
      }
      body += decoder.decode(value,{stream:true});
    }
    body += decoder.decode();
    return Response.json(rankTrips(JSON.parse(body)), {headers});
  } catch (error) {
    return Response.json({error:error instanceof SyntaxError?"Send valid JSON.":error instanceof Error?error.message:"Unable to score these trips."}, {status:400,headers});
  }
}
