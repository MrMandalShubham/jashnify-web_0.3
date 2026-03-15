import { Metadata, ResolvingMetadata } from 'next'
import { getEvent } from '@/lib/events'

type Props = {
  params: Promise<{ id: string }>
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { id } = await params
  const event = await getEvent(id)

  if (!event) return { title: 'Event Not Found | Jashnify' }

  return {
    title: `${event.title} — Jashnify`,
    description: event.description?.substring(0, 160) || 'Find the best events near you on Jashnify.',
    openGraph: {
      title: event.title,
      description: event.description || 'Join this amazing event!',
      images: event.cover_image ? [{ url: event.cover_image }] : [],
    },
  }
}

export default function EventLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
