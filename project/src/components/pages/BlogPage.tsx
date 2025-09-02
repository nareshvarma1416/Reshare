import React, { useState } from 'react';
import { 
  Search, 
  Calendar, 
  User, 
  Clock, 
  ArrowRight, 
  Heart,
  Bookmark,
  Share2,
  Filter,
  Tag
} from 'lucide-react';
import { BlogPost } from '../../types';

const BlogPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPost, setSelectedPost] = useState<string | null>(null);

  const categories = [
    { id: 'all', name: 'All Posts', color: 'gray' },
    { id: 'sustainability', name: 'Sustainability', color: 'green' },
    { id: 'community', name: 'Community', color: 'blue' },
    { id: 'tips', name: 'Tips & Guides', color: 'purple' },
    { id: 'stories', name: 'Success Stories', color: 'orange' },
    { id: 'environment', name: 'Environment', color: 'teal' }
  ];

  const blogPosts: BlogPost[] = [
    {
      id: '1',
      title: '10 Simple Ways to Reduce Waste in Your Daily Life',
      excerpt: 'Discover practical tips to minimize your environmental footprint and contribute to a more sustainable future through simple daily changes.',
      content: 'Full article content would go here...',
      author: 'Esha Wilson',
      publishedDate: '2025-01-15',
      category: 'sustainability',
      readTime: '5 min read',
      image: 'https://images.pexels.com/photos/1112048/pexels-photo-1112048.jpeg'
    },
    {
      id: '2',
      title: 'Community Success: How Mumbai Reduced Food Waste by 40%',
      excerpt: 'Learn how one neighborhood came together to create a food sharing network that transformed their community and saved tons of food.',
      content: 'Full article content would go here...',
      author: 'Dev Chen',
      publishedDate: '2025-01-14',
      category: 'community',
      readTime: '8 min read',
      image: 'https://images.pexels.com/photos/6995247/pexels-photo-6995247.jpeg'
    },
    {
      id: '3',
      title: 'The Complete Guide to Upcycling Electronics',
      excerpt: 'Transform your old electronics into useful items instead of throwing them away. Creative ideas and step-by-step instructions included.',
      content: 'Full article content would go here...',
      author: 'Tech Sustainability Team',
      publishedDate: '2025-01-13',
      category: 'tips',
      readTime: '12 min read',
      image: 'https://images.pexels.com/photos/325229/pexels-photo-325229.jpeg'
    },
    {
      id: '4',
      title: 'From Stranger to Friend: Amazing Donation Stories',
      excerpt: 'Heartwarming stories of how simple acts of giving created lasting friendships and changed lives in unexpected ways.',
      content: 'Full article content would go here...',
      author: 'Lakshmi Park',
      publishedDate: '2025-01-12',
      category: 'stories',
      readTime: '6 min read',
      image: 'https://images.pexels.com/photos/1389460/pexels-photo-1389460.jpeg'
    },
    {
      id: '5',
      title: 'The Environmental Impact of Clothing Donations',
      excerpt: 'Understanding how donating clothes instead of discarding them can significantly reduce textile waste and carbon emissions.',
      content: 'Full article content would go here...',
      author: 'Green Living Collective',
      publishedDate: '2025-01-11',
      category: 'environment',
      readTime: '7 min read',
      image: 'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg'
    },
    {
      id: '6',
      title: 'Building Stronger Communities Through Sharing',
      excerpt: 'How sharing resources creates bonds between neighbors and builds more resilient, connected communities.',
      content: 'Full article content would go here...',
      author: 'Community Development Team',
      publishedDate: '2025-01-10',
      category: 'community',
      readTime: '9 min read',
      image: 'https://images.pexels.com/photos/1181396/pexels-photo-1181396.jpeg'
    }
  ];

  const filteredPosts = blogPosts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.excerpt.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const featuredPost = blogPosts[0];

  if (selectedPost) {
    const post = blogPosts.find(p => p.id === selectedPost);
    if (post) {
      return (
        <div className="min-h-screen bg-gray-50">
          <div className="max-w-4xl mx-auto p-6">
            <button
              onClick={() => setSelectedPost(null)}
              className="mb-6 flex items-center text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowRight className="w-5 h-5 mr-2 rotate-180" />
              Back to Blog
            </button>

            <article className="bg-white rounded-2xl overflow-hidden shadow-lg">
              <img
                src={post.image}
                alt={post.title}
                className="w-full h-64 md:h-96 object-cover"
              />
              <div className="p-8">
                <div className="flex items-center space-x-4 mb-6 text-sm text-gray-500">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4" />
                    <span>{post.author}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span>{post.publishedDate}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span>{post.readTime}</span>
                  </div>
                </div>

                <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6 leading-tight">
                  {post.title}
                </h1>

                <div className="prose prose-lg max-w-none">
                  <p className="text-gray-600 leading-relaxed mb-6">
                    {post.excerpt}
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    This would contain the full article content with proper formatting, images, and engaging content about sustainability, community impact, and environmental consciousness.
                  </p>
                </div>

                <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
                  <div className="flex space-x-4">
                    <button className="flex items-center space-x-2 text-gray-600 hover:text-red-500 transition-colors">
                      <Heart className="w-5 h-5" />
                      <span>24</span>
                    </button>
                    <button className="flex items-center space-x-2 text-gray-600 hover:text-blue-500 transition-colors">
                      <Bookmark className="w-5 h-5" />
                    </button>
                    <button className="flex items-center space-x-2 text-gray-600 hover:text-green-500 transition-colors">
                      <Share2 className="w-5 h-5" />
                    </button>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    post.category === 'sustainability' ? 'text-green-600 bg-green-100' :
                    post.category === 'community' ? 'text-blue-600 bg-blue-100' :
                    post.category === 'tips' ? 'text-purple-600 bg-purple-100' :
                    post.category === 'stories' ? 'text-orange-600 bg-orange-100' :
                    'text-teal-600 bg-teal-100'
                  }`}>
                    {post.category}
                  </span>
                </div>
              </div>
            </article>
          </div>
        </div>
      );
    }
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Community Blog</h1>
        <p className="text-gray-600">Stories, tips, and insights from our sustainability community</p>
      </div>

      {/* Featured Post */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-100">
        <div className="md:flex">
          <div className="md:w-1/2">
            <img
              src={featuredPost.image}
              alt={featuredPost.title}
              className="w-full h-64 md:h-full object-cover"
            />
          </div>
          <div className="md:w-1/2 p-8">
            <div className="flex items-center space-x-2 mb-4">
              <span className="bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-1 rounded-full text-xs font-medium">
                Featured
              </span>
              <span className="text-green-600 bg-green-100 px-3 py-1 rounded-full text-xs font-medium">
                {featuredPost.category}
              </span>
            </div>
            
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 leading-tight">
              {featuredPost.title}
            </h2>
            
            <p className="text-gray-600 mb-6 leading-relaxed">
              {featuredPost.excerpt}
            </p>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4" />
                  <span>{featuredPost.author}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>{featuredPost.readTime}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedPost(featuredPost.id)}
                className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-2 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 flex items-center space-x-2"
              >
                <span>Read More</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
            />
          </div>
          
          <div className="flex space-x-2 overflow-x-auto">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-xl whitespace-nowrap transition-all duration-300 ${
                  selectedCategory === category.id
                    ? 'bg-gradient-to-r from-green-500 to-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Blog Posts Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPosts.slice(1).map((post) => (
          <article key={post.id} className="bg-white rounded-xl overflow-hidden shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
            <div className="relative">
              <img
                src={post.image}
                alt={post.title}
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute top-4 left-4">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  post.category === 'sustainability' ? 'text-green-600 bg-green-100' :
                  post.category === 'community' ? 'text-blue-600 bg-blue-100' :
                  post.category === 'tips' ? 'text-purple-600 bg-purple-100' :
                  post.category === 'stories' ? 'text-orange-600 bg-orange-100' :
                  'text-teal-600 bg-teal-100'
                }`}>
                  {post.category}
                </span>
              </div>
              <div className="absolute top-4 right-4">
                <button className="bg-white/90 backdrop-blur-sm p-2 rounded-full hover:bg-white transition-all duration-300">
                  <Bookmark className="w-4 h-4 text-gray-600 hover:text-blue-500" />
                </button>
              </div>
            </div>

            <div className="p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-3 line-clamp-2 group-hover:text-green-600 transition-colors">
                {post.title}
              </h3>
              
              <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                {post.excerpt}
              </p>

              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4" />
                  <span>{post.author}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>{post.readTime}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Calendar className="w-4 h-4" />
                  <span>{post.publishedDate}</span>
                </div>
                <button
                  onClick={() => setSelectedPost(post.id)}
                  className="text-green-600 hover:text-green-700 font-medium text-sm flex items-center space-x-1 group"
                >
                  <span>Read More</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Newsletter Signup */}
      <div className="bg-gradient-to-r from-green-500 to-blue-600 rounded-2xl p-8 text-white">
        <div className="text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Stay Updated</h2>
          <p className="text-xl text-green-100 mb-6 max-w-2xl mx-auto">
            Get weekly tips, community stories, and sustainability insights delivered to your inbox
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-xl text-gray-800 focus:ring-2 focus:ring-white focus:outline-none"
            />
            <button className="bg-white text-green-600 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-all duration-300">
              Subscribe
            </button>
          </div>
        </div>
      </div>

      {/* Popular Tags */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Popular Tags</h3>
        <div className="flex flex-wrap gap-2">
          {['Recycling', 'Zero Waste', 'Community', 'Sustainability', 'Green Living', 'Upcycling', 'Minimalism', 'Environmental Impact'].map((tag, index) => (
            <button
              key={index}
              className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-green-100 hover:text-green-700 transition-all duration-300"
            >
              <Tag className="w-3 h-3 inline mr-1" />
              {tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BlogPage;