import {handleApi} from '@backend/core/api.mjs';
import {stationRows} from '@/lib/demo-data';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const handle = (request:Request) => handleApi(request,{stations:stationRows});
export {handle as GET, handle as POST, handle as DELETE, handle as PUT, handle as PATCH};
