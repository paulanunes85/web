export function GET() {
  return new Response('WebSocket endpoint — upgrade required', { status: 426 });
}
