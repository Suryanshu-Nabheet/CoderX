import { json, type LoaderFunctionArgs } from '@remix-run/node';
import { withSecurity } from '~/lib/security';

const healthLoader = async ({ request: _request }: LoaderFunctionArgs) => {
  return json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
};

export const loader = withSecurity(healthLoader, { rateLimit: false, allowedMethods: ['GET'] });
