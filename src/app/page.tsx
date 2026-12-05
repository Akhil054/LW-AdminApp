import { redirect } from 'next/navigation';
import { ROUTES } from '@/constants/routeConstants';

const RootPage = () => redirect(ROUTES.DASHBOARD);

export default RootPage;
