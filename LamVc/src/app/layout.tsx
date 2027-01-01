import type {Metadata} from 'next';
import './globals.scss';
export const metadata:Metadata={title:'QuietSky 360 · Bầu trời kết nối',description:'Bản khung tích hợp QuietSky 360 — dữ liệu mô phỏng.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="vi"><body>{children}</body></html>;}
