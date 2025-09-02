import React, { useState, useRef } from 'react';
import { 
  Upload, 
  MapPin, 
  Phone, 
  Mail, 
  AlertCircle,
  Camera,
  Plus,
  X,
  CheckCircle
} from 'lucide-react';
import { User, DonationItem } from '../../types';

interface DonatePageProps {
  user: User | null;
  onUpdateDonations?: () => void;
}

const DonatePage: React.FC<DonatePageProps> = ({ user, onUpdateDonations }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'food',
    price: 0,
    isFree: true,
    contact: '',
    email: user?.email || '',
    location: user?.location || '',
    urgency: 'medium',
    images: [] as string[]
  });

  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check for duplicate email/username
  const checkForDuplicates = (email: string, contact: string) => {
    try {
      const existingItems = JSON.parse(localStorage.getItem('donatedItems') || '[]');
      const existingUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      
      // Check if email is already used
      const emailExists = existingItems.some((item: DonationItem) => item.email === email) ||
                         existingUsers.some((user: any) => user.email === email);
      
      // Check if contact is already used
      const contactExists = existingItems.some((item: DonationItem) => item.contact === contact) ||
                           existingUsers.some((user: any) => user.contact === contact);
      
      return { emailExists, contactExists };
    } catch (error) {
      console.error('Error checking duplicates:', error);
      return { emailExists: false, contactExists: false };
    }
  };

  const categories = [
    { id: 'food', name: 'Food', icon: '🍎', freeOnly: true },
    { id: 'clothes', name: 'Clothes', icon: '👕', freeOnly: true },
    { id: 'books', name: 'Books', icon: '📚', freeOnly: false },
    { id: 'electronics', name: 'Electronics', icon: '📱', freeOnly: false },
    { id: 'plastics', name: 'Plastics', icon: '♻️', freeOnly: false },
    { id: 'scrap', name: 'Scrap', icon: '🔧', freeOnly: false }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleCategoryChange = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    setFormData(prev => ({
      ...prev,
      category: categoryId,
      isFree: category?.freeOnly || prev.isFree,
      price: category?.freeOnly ? 0 : prev.price
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    // Validate files
    const validFiles = files.filter(file => {
      const isValidType = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type);
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB limit
      return isValidType && isValidSize;
    });

    if (validFiles.length + imageFiles.length > 5) {
      alert('Maximum 5 images allowed');
      return;
    }

    // Create preview URLs
    const newPreviewUrls = validFiles.map(file => URL.createObjectURL(file));
    
    setImageFiles(prev => [...prev, ...validFiles]);
    setImagePreviewUrls(prev => [...prev, ...newPreviewUrls]);
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviewUrls(prev => {
      const newUrls = prev.filter((_, i) => i !== index);
      // Revoke the removed URL to free memory
      URL.revokeObjectURL(prev[index]);
      return newUrls;
    });
  };

  const convertImagesToBase64 = async (): Promise<string[]> => {
    const base64Images: string[] = [];
    for (const file of imageFiles) {
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(file);
      });
      base64Images.push(base64);
    }
    return base64Images;
  };

  const saveToLocalStorage = (newItem: DonationItem) => {
    try {
      const existingItems = JSON.parse(localStorage.getItem('donatedItems') || '[]');
      const updatedItems = [newItem, ...existingItems];
      localStorage.setItem('donatedItems', JSON.stringify(updatedItems));
      
      // Trigger custom event for real-time updates
      window.dispatchEvent(new CustomEvent('donatedItemsUpdated', {
        detail: { items: [newItem] }
      }));
      
      return true;
    } catch (error) {
      console.error('Error saving to localStorage:', error);
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    setShowError(false);

    try {
      // Check for duplicates
      const { emailExists, contactExists } = checkForDuplicates(formData.email, formData.contact);
      
      if (emailExists) {
        setErrorMessage('This email is already registered. Please use a different email.');
        setShowError(true);
        setIsUploading(false);
        return;
      }
      
      if (contactExists) {
        setErrorMessage('This contact number is already registered. Please use a different number.');
        setShowError(true);
        setIsUploading(false);
        return;
      }

      // Convert images to base64
      const base64Images = await convertImagesToBase64();
      
      // Create new donation item
      const newItem: DonationItem = {
        id: `donated-${Date.now()}`,
        title: formData.title,
        description: formData.description,
        category: formData.category as any,
        price: formData.price,
        isFree: formData.isFree,
        location: formData.location,
        contact: formData.contact,
        email: formData.email,
        images: base64Images,
        urgency: formData.urgency as any,
        status: 'available',
        donorId: user?.id || `user-${Date.now()}`,
        donorName: user?.name || `Donor-${Date.now()}`,
        createdAt: new Date().toISOString().split('T')[0],
        coordinates: undefined
      };

      // Save to localStorage
      if (saveToLocalStorage(newItem)) {
        // Also save user info to registered users
        const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        const userInfo = {
          id: newItem.donorId,
          name: newItem.donorName,
          email: newItem.email,
          contact: newItem.contact,
          location: newItem.location,
          registeredAt: new Date().toISOString()
        };
        registeredUsers.push(userInfo);
        localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
        
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
        
        // Reset form
        setFormData({
          title: '',
          description: '',
          category: 'food',
          price: 0,
          isFree: true,
          contact: '',
          email: user?.email || '',
          location: user?.location || '',
          urgency: 'medium',
          images: []
        });
        
        // Clear images
        setImageFiles([]);
        setImagePreviewUrls([]);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        setErrorMessage('Error saving item. Please try again.');
        setShowError(true);
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setErrorMessage('Error submitting form. Please try again.');
      setShowError(true);
    } finally {
      setIsUploading(false);
    }
  };

  const selectedCategory = categories.find(c => c.id === formData.category);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Success Message */}
      {showSuccess && (
        <div className="fixed top-4 right-4 bg-green-500 text-white p-4 rounded-xl shadow-lg z-50 flex items-center space-x-2">
          <CheckCircle className="w-5 h-5" />
          <span>Item posted successfully! 🎉</span>
        </div>
      )}

      {/* Error Message */}
      {showError && (
        <div className="fixed top-4 right-4 bg-red-500 text-white p-4 rounded-xl shadow-lg z-50 flex items-center space-x-2">
          <AlertCircle className="w-5 h-5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Error Message */}
      {showError && (
        <div className="fixed top-4 right-4 bg-red-500 text-white p-4 rounded-xl shadow-lg z-50 flex items-center space-x-2">
          <AlertCircle className="w-5 h-5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Donate an Item</h1>
        <p className="text-gray-600">Share what you no longer need and help someone in your community</p>
      </div>

      {/* Donation Guidelines */}
      <div className="bg-gradient-to-r from-green-500 to-blue-600 rounded-2xl p-6 text-white">
        <h2 className="text-xl font-bold mb-4">Donation Guidelines</h2>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 mt-0.5 text-green-200" />
            <div>
              <strong>Food & Clothes:</strong> Always free to ensure accessibility for those in need
            </div>
          </div>
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 mt-0.5 text-blue-200" />
            <div>
              <strong>Other Items:</strong> You can choose to donate for free or sell at fair prices
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Category Selection */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Select Category</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => handleCategoryChange(category.id)}
                className={`p-4 rounded-xl text-center transition-all duration-300 ${
                  formData.category === category.id
                    ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                    : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                }`}
              >
                <div className="text-2xl mb-2">{category.icon}</div>
                <div className="text-sm font-medium">{category.name}</div>
                {category.freeOnly && (
                  <div className="text-xs mt-1 opacity-75">Free only</div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Item Details */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Item Details</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Item Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Winter Jacket, iPhone 12, Programming Books"
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe the item's condition, any special features, or why you're donating it..."
                rows={4}
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 resize-none"
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Urgency Level</label>
                <select
                  name="urgency"
                  value={formData.urgency}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="low">Low - No rush</option>
                  <option value="medium">Medium - Preferred soon</option>
                  <option value="high">High - Urgent pickup needed</option>
                </select>
              </div>

              {!selectedCategory?.freeOnly && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Pricing</label>
                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, isFree: true, price: 0 }))}
                      className={`px-4 py-2 rounded-xl transition-all duration-300 ${
                        formData.isFree ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Free
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, isFree: false }))}
                      className={`px-4 py-2 rounded-xl transition-all duration-300 ${
                        !formData.isFree ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Sell
                    </button>
                  </div>
                  {!formData.isFree && (
                    <div className="mt-2 relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 text-lg font-bold">₹</span>
                      <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleInputChange}
                        placeholder="Price in INR"
                        className="w-full pl-12 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        min="1"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Contact Information</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="tel"
                name="contact"
                value={formData.contact}
                onChange={handleInputChange}
                placeholder="Phone Number"
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                required
              />
            </div>

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-7 w-5 h-5" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Email Address"
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                required
              />
            </div>

            <div className="md:col-span-2 relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Pickup Location (Street, City, State)"
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                required
              />
            </div>
          </div>
        </div>

        {/* Image Upload */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Add Photos</h3>
          
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          
          {/* Image previews */}
          {imagePreviewUrls.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Selected Images ({imagePreviewUrls.length}/5)</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {imagePreviewUrls.map((url, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={url}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg border border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Upload area */}
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-green-400 transition-colors duration-300">
            <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">Drag and drop images here, or click to browse</p>
            <p className="text-sm text-gray-500 mb-4">Support for JPG, PNG, WebP (Max 5 images, 10MB each)</p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={imageFiles.length >= 5}
              className={`px-6 py-2 rounded-xl transition-all duration-300 ${
                imageFiles.length >= 5
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700'
              }`}
            >
              <Plus className="w-4 h-4 inline mr-2" />
              {imageFiles.length >= 5 ? 'Max Images Reached' : 'Add Photos'}
            </button>
            {imageFiles.length > 0 && (
              <p className="text-sm text-green-600 mt-2">
                {imageFiles.length} image(s) selected
              </p>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div>
              <h3 className="font-bold text-gray-800">Ready to post your donation?</h3>
              <p className="text-gray-600 text-sm">Your item will be visible to the community immediately</p>
            </div>
            <div className="flex space-x-4">
              <button
                type="button"
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-300"
              >
                Save as Draft
              </button>
              <button
                type="submit"
                disabled={isUploading}
                className={`px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 ${
                  isUploading
                    ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700'
                }`}
              >
                {isUploading ? 'Posting...' : 'Post Donation'}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Donation Tips */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">💡 Tips for Successful Donations</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-sm font-bold">1</div>
              <div>
                <strong>Take clear photos:</strong> Well-lit images help recipients understand the item's condition
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">2</div>
              <div>
                <strong>Be descriptive:</strong> Include size, condition, and any special features
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold">3</div>
              <div>
                <strong>Set realistic urgency:</strong> Help others prioritize their requests
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white text-sm font-bold">4</div>
              <div>
                <strong>Provide accurate location:</strong> Makes pickup coordination easier
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center text-white text-sm font-bold">5</div>
              <div>
                <strong>Respond quickly:</strong> Fast communication leads to successful donations
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-teal-500 rounded-full flex items-center justify-center text-white text-sm font-bold">6</div>
              <div>
                <strong>Keep items clean:</strong> Clean items show respect for recipients
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonatePage;