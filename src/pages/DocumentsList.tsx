import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { FileText, ChevronRight, Store, Mail, Phone, MapPin } from 'lucide-react';
import { useGetAllRestaurantsQuery } from '../redux/features/dashboardApi';
import { AdminLayout } from '../components/layout/AdminLayout';

export function DocumentsList() {
  const navigate = useNavigate();
  // We can pass limit and page if necessary, based on the backend API requirements.
  const { data: response, isLoading, error } = useGetAllRestaurantsQuery({ page: 1, limit: 20 });

  // Extract pending providers from response
  let pendingProviders = response?.restaurants || [];

  // Filter providers to only show those where alcohol is true
  const displayProviders = pendingProviders.filter((provider: any) => provider?.alcohol === true || provider?.sellsAlcohol === true);

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex h-full items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-r-transparent"></div>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="p-8">
          <Card className="p-12 text-center border-red-100">
            <p className="text-red-500 font-medium">Failed to load pending providers.</p>
          </Card>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-8 space-y-6">
        <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Provider Documents</h1>
          <p className="text-sm text-gray-500 mt-1">Review verification documents for pending providers.</p>
        </div>
      </div>

      {displayProviders.length === 0 ? (
        <Card className="p-16 text-center border-dashed bg-gray-50/50">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center shadow-sm">
              <FileText className="h-8 w-8 text-gray-300" />
            </div>
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">No Documents to Review</h3>
          <p className="text-gray-500">There are no pending providers right now.</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {displayProviders.map((provider: any) => (
            <Card 
              key={provider.restaurantId || provider._id} 
              className="p-6 transition-all hover:shadow-md hover:border-primary/20 group cursor-pointer"
              onClick={() => navigate(`/documents/${provider.restaurantId || provider._id}`)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-5">
                  <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    {provider.restaurantName ? (
                      <span className="text-primary font-bold text-lg">{provider.restaurantName.charAt(0).toUpperCase()}</span>
                    ) : (
                      <Store className="h-6 w-6 text-primary" />
                    )}
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{provider.restaurantName || 'Unknown Restaurant'}</h3>
                    <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-500">
                      <span className="flex items-center gap-1.5 font-medium text-gray-600">
                        <Store className="h-4 w-4 text-gray-400" />
                        {provider.owner || provider.ownerName || provider.providerName || 'Unknown Owner'}
                      </span>
                      {provider.email && (
                        <span className="flex items-center gap-1.5">
                          <Mail className="h-4 w-4 text-gray-400" />
                          {provider.email}
                        </span>
                      )}
                      {provider.phone && (
                        <span className="flex items-center gap-1.5">
                          <Phone className="h-4 w-4 text-gray-400" />
                          {provider.phone}
                        </span>
                      )}
                      {(provider.city || provider.state) && (
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-gray-400" />
                          {provider.city ? `${provider.city}, ` : ''}{provider.state}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold uppercase tracking-wider">
                    {provider.status || provider.verificationStatus || 'Pending'}
                  </span>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/documents/${provider.restaurantId || provider._id}`);
                    }}
                    className="group-hover:bg-primary group-hover:text-white"
                  >
                    View Documents
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      </div>
    </AdminLayout>
  );
}
