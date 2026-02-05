import { redirect } from 'next/navigation';

export default function Home() {
    // Redirigir siempre al login (el middleware o el login manejarán el acceso al dashboard)
    redirect('/login');
}
