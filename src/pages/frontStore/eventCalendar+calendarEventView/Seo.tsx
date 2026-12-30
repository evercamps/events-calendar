import React from 'react';

interface Props {
  seo: {
    title: string;
    description: string;
    canonicalUrl: string;
    image: string | null;
    structuredData: string | null;
  } | null;
}

/** What search engines and social media read; the title and description come from the page info. */
export default function Seo({ seo }: Props) {
  if (!seo) return null;
  return (
    <>
      <link rel="canonical" href={seo.canonicalUrl} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={seo.title} />
      <meta property="og:description" content={seo.description} />
      <meta property="og:url" content={seo.canonicalUrl} />
      {seo.image && <meta property="og:image" content={seo.image} />}
      <meta name="twitter:card" content={seo.image ? 'summary_large_image' : 'summary'} />
      {seo.structuredData && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: seo.structuredData }} />
      )}
    </>
  );
}

export const layout = {
  areaId: 'head',
  sortOrder: 10
};

export const query = `
  query Query {
    seo: eventCalendarSeo(uuid: getContextValue("calendarEventUuid", null)) {
      title
      description
      canonicalUrl
      image
      structuredData
    }
  }
`;
