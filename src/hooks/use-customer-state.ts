import { useQuery } from '@tanstack/react-query';
import { authClient } from '@/lib/auth-client';

export function useCustomerState() {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;

  const query = useQuery({
    queryKey: ['customer-state', userId],
    queryFn: async () => {
      const response = await authClient.customer.state();
      if (response.error) {
        throw new Error(
          response.error.message || 'Failed to fetch customer state'
        );
      }
      return response.data;
    },
    enabled: !!userId
  });

  const isPro = !!query.data?.activeSubscriptions?.some(
    (sub) => sub.status === 'active' || sub.status === 'trialing'
  );

  return {
    ...query,
    isPro
  };
}
