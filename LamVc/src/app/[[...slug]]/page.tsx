import {notFound} from 'next/navigation';
import Workspace from '@/components/Workspace';
const routes=['','theo-doi','lich-bay','giai-phap','phan-anh','dang-nhap','dang-ky'];
export default async function Page({params}:{params:Promise<{slug?:string[]}>}){const {slug}=await params;const route=(slug||[]).join('/');if(!routes.includes(route))notFound();return <Workspace route={route}/>;}
