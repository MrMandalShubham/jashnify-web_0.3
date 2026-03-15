import { Metadata, ResolvingMetadata } from 'next'
import { getProfileByUsername } from '@/lib/profile'

type Props = {
  params: Promise<{ username: string }>
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { username } = await params
  const profile = await getProfileByUsername(username)

  if (!profile) return { title: 'Profile Not Found | Jashnify' }

  return {
    title: `${profile.full_name} (@${profile.username}) — Jashnify`,
    description: profile.bio?.substring(0, 160) || `Check out ${profile.full_name}'s profile on Jashnify.`,
    openGraph: {
      title: profile.full_name,
      description: profile.bio || `Check out ${profile.full_name}'s profile on Jashnify.`,
      images: profile.avatar_url ? [{ url: profile.avatar_url }] : [],
    },
  }
}

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
