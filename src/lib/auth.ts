import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { compare, hash } from "bcryptjs"
import type { InterestId } from "@/content/curriculum"
import { isInterestId } from "@/content/curriculum"
import { prisma } from "@/lib/db"

const COOKIE = "wq_session"
const THIRTY_DAYS = 60 * 60 * 24 * 30

export type ParentView = {
  id: string
  name: string
  email: string
}

export type ChildView = {
  id: string
  name: string
  yearLevel: number
  avatar: string
  interests: InterestId[]
  points: number
  streak: number
  lastPracticeDate: string | null
}

export function toChildView(child: {
  id: string
  name: string
  yearLevel: number
  avatar: string
  interests: string
  points: number
  streak: number
  lastPracticeDate: string | null
}): ChildView {
  const parsed = JSON.parse(child.interests) as string[]
  return {
    id: child.id,
    name: child.name,
    yearLevel: child.yearLevel,
    avatar: child.avatar,
    interests: parsed.filter(isInterestId),
    points: child.points,
    streak: child.streak,
    lastPracticeDate: child.lastPracticeDate,
  }
}

export async function hashSecret(value: string) {
  return hash(value, 10)
}

export async function checkSecret(value: string, hashed: string) {
  return compare(value, hashed)
}

async function tokenFromCookie() {
  const jar = await cookies()
  return jar.get(COOKIE)?.value
}

export async function getParent(): Promise<ParentView | null> {
  const token = await tokenFromCookie()
  if (!token) return null
  const session = await prisma.session.findUnique({
    where: { token },
    include: { parent: true },
  })
  if (!session || session.expiresAt.getTime() < Date.now()) {
    if (session) await prisma.session.delete({ where: { id: session.id } }).catch(() => {})
    return null
  }
  return { id: session.parent.id, name: session.parent.name, email: session.parent.email }
}

export async function requireParent() {
  const parent = await getParent()
  if (!parent) redirect("/login")
  return parent
}

export async function requireChild(childId: string) {
  const parent = await requireParent()
  const child = await prisma.child.findFirst({
    where: { id: childId, parentId: parent.id },
  })
  if (!child) redirect("/parent")
  return { parent, child: toChildView(child), record: child }
}

export async function startSession(parentId: string) {
  const token = crypto.randomUUID() + crypto.randomUUID().replaceAll("-", "")
  const expiresAt = new Date(Date.now() + THIRTY_DAYS * 1000)
  await prisma.session.create({ data: { token, parentId, expiresAt } })
  const jar = await cookies()
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    // Production on Vercel is HTTPS. A Secure cookie is sent on that site and is not sent over plain HTTP.
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: THIRTY_DAYS,
  })
}

export async function clearSession() {
  const token = await tokenFromCookie()
  if (token) await prisma.session.deleteMany({ where: { token } })
  const jar = await cookies()
  jar.delete(COOKIE)
}
