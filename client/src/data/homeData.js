// Categories data
export const categories = [
    { id: 1, icon: '👗', name: 'Dresses' },
    { id: 2, icon: '👚', name: 'Tops' },
    { id: 3, icon: '👖', name: 'Bottoms' },
    { id: 4, icon: '🧥', name: 'Outerwear' }
];

// Products data
export const products = [
    {
        id: 1,
        name: 'Vintage Denim Jacket',
        price: 89,
        originalPrice: 120,
        rating: 4,
        reviewCount: 24,
        tag: 'NEW',
        tagType: 'new'
    },
    {
        id: 2,
        name: 'Floral Mini Dress',
        price: 65,
        originalPrice: null,
        rating: 5,
        reviewCount: 12,
        tag: null,
        tagType: null
    },
    {
        id: 3,
        name: 'Oversized Blazer',
        price: 95,
        originalPrice: 130,
        rating: 4,
        reviewCount: 45,
        tag: 'HOT',
        tagType: 'hot'
    },
    {
        id: 4,
        name: 'High-Waist Jeans',
        price: 78,
        originalPrice: null,
        rating: 5,
        reviewCount: 89,
        tag: 'SALE',
        tagType: 'sale'
    }
];

// Footer links data
export const footerLinks = {
    cider: [
        { name: 'About Us', href: '#' },
        { name: 'Careers', href: '#' },
        { name: 'Press', href: '#' }
    ],
    shop: [
        { name: 'New Arrivals', href: '#' },
        { name: 'Clothing', href: '#' },
        { name: 'Accessories', href: '#' }
    ],
    support: [
        { name: 'Contact Us', href: '#' },
        { name: 'Size Guide', href: '#' },
        { name: 'FAQ', href: '#' }
    ],
    connect: [
        { name: 'Instagram', href: '#' },
        { name: 'TikTok', href: '#' },
        { name: 'Twitter', href: '#' }
    ]
};
