import { navItems } from "@/utils/navigation"
import tw from "@/utils/tw";
import Link from "next/link"
import { useRouter } from "next/router"

const isActive = (pathname:string, href:string) => 
  href === '/' ? pathname === '/' : pathname.startsWith(href);

function Header() {

  const { pathname } = useRouter();

  return (
    <header className="bg-white text-slate-600 flex justify-between px-4 py-2 items-center">
      <h1>
        <Link href="/">🤡</Link>
      </h1>
      <nav>
        <h2 className="sr-only">메인 메뉴</h2>
        <ul className="flex gap-3 text-xs">
          {
            navItems.map(({href, label}) => {
              const active = isActive(pathname, href);
              return (
                <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={
                    tw(
                      "hover:text-red-400 transition-colors font-bold",
                      active && "text-red-500 underline"
                    )
                  }
                >{label}</Link>
              </li>
              )
            })
          }
        </ul>
      </nav >
    </header>
  )
}
export default Header