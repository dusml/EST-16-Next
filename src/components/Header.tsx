import { navItems } from "@/utils/navigation"
import tw from "@/utils/tw";
import Image from "next/image";
import Link from "next/link"
import { useRouter } from "next/router"

function Header() {

  const router = useRouter();


  return (
    <header className="bg-white text-slate-600 flex justify-between px-4 py-2 items-center">
      <h1>
        <Link href="/">
          <Image
            src="/logo.png"
            alt="VISTA 로고"
            width={160}
            height={90}
            className="w-30 h-auto"
            loading="eager"
          />
        </Link>
      </h1>
      <nav>
        <h2 className="sr-only">메인 메뉴</h2>
        <ul className="flex gap-3 text-xs">
          {
            navItems.map(({href, label}) => (
              <li key={href}>
                <Link
                  href={href}
                  className={
                    tw(
                      "hover:text-red-400 transition-colors font-bold",
                      router.pathname === href && "text-red-500 underline"
                    )
                  }
                >{label}</Link>
              </li>
            ))
          }
        </ul>
      </nav >
    </header>
  )
}
export default Header