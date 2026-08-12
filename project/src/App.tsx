import { useEffect, useState } from 'react';
import { CartProvider } from '@/context/CartContext';
import Storefront from '@/pages/Storefront';
import Admin from '@/pages/Admin';

function useRoute() {
  const [route, setRoute] = useState(window.location.pathname);
  useEffect(() => {
    const onPop = () => setRoute(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  return route;
}

export default function App() {
  const route = useRoute();
  const isAdmin = route.startsWith('/admin');

  if (isAdmin) {
    return <Admin />;
  }

  return (
    <CartProvider>
      <Storefront />
    </CartProvider>
  );
}
