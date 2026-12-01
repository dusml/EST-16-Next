import "@/styles/globals.css";
import type { AppProps } from "next/app";
// import Header from "./components/Header";
// import Footer from "./components/Footer";
import GlobalLayout from "../components/GlobalLayout";
import { NextPage } from "next";
import { ReactElement, ReactNode } from "react";

// global laout settings

export type NextPageWithLayout<P = object> = NextPage<P> & {
  getLayout?: (page: ReactElement) => ReactNode
}

type AppPropsWithLayout = AppProps & {
  Component: NextPageWithLayout
}



export default function App({ Component, pageProps }: AppPropsWithLayout) {

  const getLayout = Component.getLayout ?? ((page) => page);

  return (
    <>
      <GlobalLayout>
        {getLayout(<Component {...pageProps} />)}
      </GlobalLayout>
    </>
  )
}

/*
  <_app.tsx - 공통 레이아웃>

  - 모든 페이지에 공통 컴포넌트를 적용할 수 있다.
  - Header, Footer를 공통 영역으로 관리한다.
  - Component는 현재 경로에 해당하는 페이지이다.
  - pageProps는 해당 페이지에 전달할 Props이다.
  - 페이지 이동 시 Component 영역이 변경된다.
  공통적으로 관리 해야 하는 것은 app에서 관리가 된다.
*/