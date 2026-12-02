export function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === 'www.ledgeredge.co.za') {
    url.hostname = 'ledgeredge.co.za';
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
