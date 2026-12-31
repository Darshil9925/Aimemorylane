import Link from "next/link"

const links = {
  Create: [
    { label: "Photobooth", href: "/create/photobooth" },
    { label: "Polaroids", href: "/create/polaroid" },
    { label: "Disposable Camera", href: "/create/disposable" },
    { label: "Scrapbook", href: "/create/scrapbook" },
    { label: "Memory Pack", href: "/create/memory-pack" },
  ],
  Explore: [
    { label: "The story", href: "/story" },
    { label: "Pricing", href: "/pricing" },
    { label: "Sign in", href: "/login" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Cookies", href: "/privacy#cookies" },
    { label: "Terms of Service", href: "/terms" },
  ],
}

export function Footer() {
  return (
    <footer className="border-t border-gray-100 py-16 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-10 mb-12">
          <div className="col-span-2 sm:col-span-1">
            <p className="font-bold text-lg tracking-tight mb-3">memory booth ✦</p>
            <p className="text-sm text-gray-400 leading-relaxed max-w-xs">
              Turn your camera roll into memories that feel physical, nostalgic, and worth sharing.
            </p>
          </div>
          {Object.entries(links).map(([group, items]) => (
            <div key={group}>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
                {group}
              </p>
              <ul className="space-y-2.5">
                {items.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-100 pt-8">
          <p className="text-sm text-gray-400">
            © {new Date().getFullYear()} AI Memory Booth. Made with love.
          </p>
        </div>
      </div>
    </footer>
  )
}
