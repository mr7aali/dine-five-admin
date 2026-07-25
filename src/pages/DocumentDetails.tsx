import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { FileText, ArrowLeft, Download, ExternalLink } from 'lucide-react';
import { useGetProviderVerificationDetailsQuery } from '../redux/features/dashboardApi';
import { AdminLayout } from '../components/layout/AdminLayout';

export function DocumentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: response, isLoading, error } = useGetProviderVerificationDetailsQuery(id);

  const provider = response?.data?.provider || response?.data || response || {};
  const documents = response?.data?.documents || provider?.documents || [];

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex h-full items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-r-transparent"></div>
        </div>
      </AdminLayout>
    );
  }

  if (error || !provider) {
    return (
      <AdminLayout>
        <div className="p-8">
          <Button variant="ghost" onClick={() => navigate('/documents')} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to List
          </Button>
          <Card className="p-12 text-center border-red-100">
            <p className="text-red-500 font-medium">Failed to load provider documents.</p>
          </Card>
        </div>
      </AdminLayout>
    );
  }

  const renderDocumentCard = (doc: any, title: string) => {
    if (!doc || !doc.url) return null;
    
    // Check if it's an image or PDF
    const isImage = doc.url.match(/\.(jpeg|jpg|gif|png)$/i) != null || doc.url.includes('image');
    
    return (
      <Card className="overflow-hidden group">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            {title}
          </h3>
          <div className="flex gap-2">
            <a 
              href={doc.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
              title="View in new tab"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
            <a 
              href={doc.url} 
              download 
              className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
              title="Download"
            >
              <Download className="h-4 w-4" />
            </a>
          </div>
        </div>
        <div className="bg-gray-100 aspect-video flex items-center justify-center relative overflow-hidden">
          {isImage ? (
            <img 
              src={doc.url} 
              alt={title}
              className="w-full h-full object-cover transition-transform group-hover:scale-105"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = 'https://placehold.co/600x400?text=Preview+Not+Available';
              }}
            />
          ) : (
            <div className="text-center p-6">
              <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-500">Document preview not available for this file type.</p>
              <a 
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-primary hover:underline text-sm font-bold"
              >
                Click to view
              </a>
            </div>
          )}
        </div>
        <div className="p-4 bg-white">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Status</p>
              <p className="font-medium text-gray-900 capitalize">{doc.status || 'Submitted'}</p>
            </div>
            {doc.uploadedAt && (
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Uploaded</p>
                <p className="font-medium text-gray-900">{new Date(doc.uploadedAt).toLocaleDateString()}</p>
              </div>
            )}
          </div>
        </div>
      </Card>
    );
  };

  return (
    <AdminLayout>
      <div className="p-8 space-y-6">
        <Button variant="ghost" onClick={() => navigate('/documents')} className="mb-2 -ml-4 hover:bg-gray-100">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Documents
        </Button>

        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{provider.restaurantName || 'Unknown Restaurant'}</h1>
            <p className="text-sm text-gray-500 mt-1">Verification Documents</p>
          </div>
          <div className="px-4 py-2 bg-yellow-50 text-yellow-700 rounded-xl font-bold text-sm border border-yellow-200">
            Status: {provider.verificationStatus || 'Pending'}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {renderDocumentCard(documents.find((d: any) => d.type === 'business_license') || documents[0], 'Business License')}
          {renderDocumentCard(documents.find((d: any) => d.type === 'alcohol_license') || documents[1], 'Alcohol License')}
          {renderDocumentCard(documents.find((d: any) => d.type === 'owner_id') || documents[2], 'Owner ID')}
        </div>
        
        {documents.length === 0 && (
          <Card className="p-16 text-center border-dashed bg-gray-50/50 mt-6">
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center shadow-sm">
                <FileText className="h-8 w-8 text-gray-300" />
              </div>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">No Documents Uploaded</h3>
            <p className="text-gray-500">This provider hasn't uploaded any verification documents yet.</p>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}
