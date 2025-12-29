// Sample data for testing the application
const sampleData = {
    orders: [
        {
            customerName: "احمد محمدی",
            customerPhone: "09123456789",
            orderDate: "2024-01-15",
            deliveryDate: "2024-01-22",
            orderType: "suit",
            notes: "کت و شلوار مشکی برای مراسم عروسی"
        },
        {
            customerName: "فاطمه احمدی",
            customerPhone: "09987654321",
            orderDate: "2024-01-16",
            deliveryDate: "2024-01-25",
            orderType: "dress",
            notes: "لباس مجلسی آبی"
        }
    ],
    sizes: [
        {
            name: "کوچک (S)",
            category: "dress",
            description: "اندازه کوچک برای لباس‌های زنانه"
        },
        {
            name: "متوسط (M)",
            category: "dress",
            description: "اندازه متوسط برای لباس‌های زنانه"
        },
        {
            name: "بزرگ (L)",
            category: "dress",
            description: "اندازه بزرگ برای لباس‌های زنانه"
        },
        {
            name: "46",
            category: "suit",
            description: "اندازه 46 برای کت و شلوار مردانه"
        },
        {
            name: "48",
            category: "suit",
            description: "اندازه 48 برای کت و شلوار مردانه"
        }
    ],
    sets: [
        {
            name: "ست عروسی کلاسیک",
            category: "wedding",
            description: "کت و شلوار مشکی با پیراهن سفید و کراوات"
        },
        {
            name: "ست مهمانی",
            category: "party",
            description: "کت و شلوار سرمه‌ای با پیراهن آبی روشن"
        },
        {
            name: "ست رسمی",
            category: "formal",
            description: "کت و شلوار خاکستری با پیراهن سفید"
        }
    ],
    catalog: [
        {
            name: "کت و شلوار مردانه کلاسیک",
            category: "suit",
            price: 2500000,
            description: "کت و شلوار مردانه از پارچه مرغوب"
        },
        {
            name: "لباس مجلسی زنانه",
            category: "dress",
            price: 1800000,
            description: "لباس مجلسی زنانه با طراحی مدرن"
        },
        {
            name: "پیراهن مردانه",
            category: "shirt",
            price: 450000,
            description: "پیراهن مردانه از پارچه کتان"
        },
        {
            name: "شلوار مردانه",
            category: "pants",
            price: 650000,
            description: "شلوار مردانه از پارچه مرغوب"
        }
    ]
};

// Function to load sample data
async function loadSampleData() {
    try {
        console.log('در حال بارگذاری داده‌های نمونه...');
        
        // Check if data already exists to avoid duplicates
        const existingOrders = await dbManager.getAllOrders();
        const existingSizes = await dbManager.getAllSizes();
        const existingSets = await dbManager.getAllSets();
        const existingCatalog = await dbManager.getAllCatalogItems();
        
        // Load sample orders only if none exist
        if (existingOrders.length === 0) {
            for (const order of sampleData.orders) {
                try {
                    await dbManager.addOrder(order);
                } catch (error) {
                    if (error.name === 'ConstraintError') {
                        console.warn('Order already exists, skipping:', order.orderNumber);
                    } else {
                        throw error;
                    }
                }
            }
        }
        
        // Load sample sizes only if none exist
        if (existingSizes.length === 0) {
            for (const size of sampleData.sizes) {
                try {
                    await dbManager.addSize(size);
                } catch (error) {
                    if (error.name === 'ConstraintError') {
                        console.warn('Size already exists, skipping:', size.name);
                    } else {
                        throw error;
                    }
                }
            }
        }
        
        // Load sample sets only if none exist
        if (existingSets.length === 0) {
            for (const set of sampleData.sets) {
                try {
                    await dbManager.addSet(set);
                } catch (error) {
                    if (error.name === 'ConstraintError') {
                        console.warn('Set already exists, skipping:', set.name);
                    } else {
                        throw error;
                    }
                }
            }
        }
        
        // Load sample catalog items only if none exist
        if (existingCatalog.length === 0) {
            for (const item of sampleData.catalog) {
                try {
                    await dbManager.addCatalogItem(item);
                } catch (error) {
                    if (error.name === 'ConstraintError') {
                        console.warn('Catalog item already exists, skipping:', item.name);
                    } else {
                        throw error;
                    }
                }
            }
        }
        
        console.log('داده‌های نمونه با موفقیت بارگذاری شدند');
        return true;
    } catch (error) {
        console.error('خطا در بارگذاری داده‌های نمونه:', error);
        return false;
    }
}

// Function to clear all data
async function clearAllData() {
    try {
        console.log('در حال پاک کردن تمام داده‌ها...');
        
        // Get all data first
        const orders = await dbManager.getAllOrders();
        const sizes = await dbManager.getAllSizes();
        const sets = await dbManager.getAllSets();
        const catalog = await dbManager.getAllCatalogItems();
        
        // Delete all orders
        for (const order of orders) {
            await dbManager.deleteOrder(order.id);
        }
        
        // Delete all sizes
        for (const size of sizes) {
            await dbManager.deleteSize(size.id);
        }
        
        // Delete all sets
        for (const set of sets) {
            await dbManager.deleteSet(set.id);
        }
        
        // Delete all catalog items
        for (const item of catalog) {
            await dbManager.deleteCatalogItem(item.id);
        }
        
        console.log('تمام داده‌ها پاک شدند');
        return true;
    } catch (error) {
        console.error('خطا در پاک کردن داده‌ها:', error);
        return false;
    }
}

// Make functions available globally for testing
window.loadSampleData = loadSampleData;
window.clearAllData = clearAllData;
window.sampleData = sampleData;
