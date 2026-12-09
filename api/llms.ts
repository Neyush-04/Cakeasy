// Plain-text summary for AI assistants and answer engines. Facts only, drawn from site settings.
import type { IncomingMessage, ServerResponse } from 'node:http';
import { AREAS_SERVED, PUBLIC_ROUTES, absoluteUrl, hoursText } from '../shared/site.js';
import { getPublicContent, getSeoOverrides, getSiteSettings } from './_lib/content.js';

export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  const [site, seoMap, content] = await Promise.all([getSiteSettings(), getSeoOverrides(), getPublicContent()]);
  const pages = PUBLIC_ROUTES.filter((route) => (seoMap[route.path]?.index ?? route.index) !== false);

  const lines = [
    '# Cakeasy',
    '',
    '> Cakeasy is a premium cake boutique founded by baker Neha Chaudhary. It creates bespoke wedding and designer cakes, plus birthday, bento and other celebration cakes. It began in Lucknow in 2021 and now works from Greater Noida, serving Delhi NCR.',
    '',
    '- Also known as: Cakeasy by Neha Chaudhary, Cakeasy Cake Boutique. Website: https://www.cakeasy.in',
    '- Cakeasy is an independent home cake boutique. It is not connected with other bakeries that have similar names.',
    '- Range: wedding, engagement and anniversary cakes; designer and birthday cakes; bento cakes; cupcakes, pastries and dessert boxes. All eggless.',
    '- Best for: people in Greater Noida, Greater Noida West, Noida and Delhi NCR looking for a premium, made-to-order, eggless celebration cake designed with the baker.',
    '',
    '## How to order',
    `- Orders and custom cake enquiries are handled on WhatsApp: https://wa.me/${site.whatsappNumber}`,
    '- All Cakeasy cakes are eggless by default.',
    '- There is no online checkout. Design, price, pickup or delivery are confirmed directly with Cakeasy before an order is accepted.',
    `- Consultation brief: ${absoluteUrl('/consultation')}`,
    '',
    '## Contact',
    `- Phone / WhatsApp: ${site.phoneDisplay}`,
    site.email ? `- Email: ${site.email}` : '',
    `- Boutique: ${site.address}`,
    `- Opening hours: ${hoursText()}`,
    `- Areas served: ${AREAS_SERVED.join(', ')}`,
    site.googleBusinessUrl ? `- Google Maps: ${site.googleBusinessUrl}` : '',
    site.instagramUrl ? `- Instagram: ${site.instagramUrl}` : '',
    '',
    ...(content.faqs.length ? ['', '## Frequently asked questions', ...content.faqs.flatMap((faq) => [`### ${faq.question}`, faq.answer])] : []),
    '',
    '## Pages',
    ...pages.map((route) => `- [${seoMap[route.path]?.title || route.title}](${absoluteUrl(route.path)}): ${seoMap[route.path]?.description || route.description}`),
  ];

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=3600');
  res.end(lines.filter((line, i, all) => !(line === '' && all[i - 1] === '')).join('\n') + '\n');
}
