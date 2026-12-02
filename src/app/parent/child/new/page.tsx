import { ChildForm } from "@/components/child-form"
import { createChild } from "@/lib/actions"

export const metadata = { title: "Add a child" }

export default function NewChildPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-4xl">Add a child</h1>
      <p className="text-[#5C6578]">
        This profile stays on your account. Hand over the device when it is time to practise.
      </p>
      <div className="rounded-[2rem] bg-white p-5 ring-1 ring-[#F0DCC4]">
        <ChildForm action={createChild} />
      </div>
    </div>
  )
}
