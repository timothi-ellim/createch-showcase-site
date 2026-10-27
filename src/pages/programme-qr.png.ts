import QRCode from 'qrcode';
import { snapshot } from '../data/catalogue';
import { snapshotOrigin } from '../lib/project-url';
import { websiteQrOptions } from '../lib/website-qr';
export const prerender = true;
export async function GET() {
  const bytes = await QRCode.toBuffer(
    `${snapshotOrigin(snapshot)}/programme/`,
    { ...websiteQrOptions, type: 'png', scale: 12 },
  );
  return new Response(new Uint8Array(bytes), {
    headers: { 'Content-Type': 'image/png' },
  });
}
