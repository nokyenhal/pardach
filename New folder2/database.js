// Database Management Class
class DatabaseManager {
    constructor() {
        this.dbName = 'OrderManagementDB';
        this.version = 3; // Incremented to add catalog workflow tables
        this.db = null;
    }

    // Initialize database
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => {
                console.error('خطا در باز کردن پایگاه داده:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                console.log('پایگاه داده با موفقیت باز شد');
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                const oldVersion = event.oldVersion;
                console.log('ایجاد/به‌روزرسانی پایگاه داده از نسخه', oldVersion, 'به نسخه', this.version);

                // Create Customers Store (only if upgrading from version 1 or creating new)
                if (oldVersion < 2 && !db.objectStoreNames.contains('customers')) {
                    console.log('ایجاد جدول مشتریان');
                    const customersStore = db.createObjectStore('customers', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    customersStore.createIndex('name', 'name', { unique: false });
                    customersStore.createIndex('phone', 'phone', { unique: true });
                    customersStore.createIndex('city', 'city', { unique: false });
                    customersStore.createIndex('address', 'address', { unique: false });
                    customersStore.createIndex('createdAt', 'createdAt', { unique: false });
                }

                // Create Orders Store
                if (!db.objectStoreNames.contains('orders')) {
                    const ordersStore = db.createObjectStore('orders', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    ordersStore.createIndex('customerId', 'customerId', { unique: false });
                    ordersStore.createIndex('customerName', 'customerName', { unique: false });
                    ordersStore.createIndex('customerPhone', 'customerPhone', { unique: false });
                    ordersStore.createIndex('orderDate', 'orderDate', { unique: false });
                    ordersStore.createIndex('deliveryDate', 'deliveryDate', { unique: false });
                    ordersStore.createIndex('orderType', 'orderType', { unique: false });
                    ordersStore.createIndex('status', 'status', { unique: false });
                    ordersStore.createIndex('orderNumber', 'orderNumber', { unique: true });
                } else if (oldVersion < 2) {
                    // Add customerId index to existing orders store
                    const transaction = event.target.transaction;
                    const ordersStore = transaction.objectStore('orders');
                    if (!ordersStore.indexNames.contains('customerId')) {
                        ordersStore.createIndex('customerId', 'customerId', { unique: false });
                    }
                }

                // Create Order Items Store (for sets and clothes in each order)
                if (!db.objectStoreNames.contains('orderItems')) {
                    const orderItemsStore = db.createObjectStore('orderItems', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    orderItemsStore.createIndex('orderId', 'orderId', { unique: false });
                    orderItemsStore.createIndex('itemType', 'itemType', { unique: false });
                    orderItemsStore.createIndex('barcode', 'barcode', { unique: true });
                    orderItemsStore.createIndex('itemCode', 'itemCode', { unique: true });
                }

                // Create Sizes Store
                if (!db.objectStoreNames.contains('sizes')) {
                    const sizesStore = db.createObjectStore('sizes', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    sizesStore.createIndex('name', 'name', { unique: true });
                    sizesStore.createIndex('category', 'category', { unique: false });
                }

                // Create Sets Store
                if (!db.objectStoreNames.contains('sets')) {
                    const setsStore = db.createObjectStore('sets', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    setsStore.createIndex('name', 'name', { unique: true });
                    setsStore.createIndex('category', 'category', { unique: false });
                }

                // Create Catalog Store (legacy)
                if (!db.objectStoreNames.contains('catalog')) {
                    const catalogStore = db.createObjectStore('catalog', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    catalogStore.createIndex('name', 'name', { unique: false });
                    catalogStore.createIndex('category', 'category', { unique: false });
                    catalogStore.createIndex('price', 'price', { unique: false });
                }

                // Create Files Store (for uploaded SVG files)
                if (oldVersion < 3 && !db.objectStoreNames.contains('files')) {
                    console.log('ایجاد جدول فایل‌ها');
                    const filesStore = db.createObjectStore('files', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    filesStore.createIndex('hash', 'hash', { unique: true });
                    filesStore.createIndex('code_name', 'code_name', { unique: true });
                    filesStore.createIndex('original_name', 'original_name', { unique: false });
                    filesStore.createIndex('uploaded_at', 'uploaded_at', { unique: false });
                }

                // Create Designs Store (for design metadata)
                if (oldVersion < 3 && !db.objectStoreNames.contains('designs')) {
                    console.log('ایجاد جدول طرح‌ها');
                    const designsStore = db.createObjectStore('designs', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    designsStore.createIndex('file_id', 'file_id', { unique: false });
                    designsStore.createIndex('code', 'code', { unique: true });
                    designsStore.createIndex('type', 'type', { unique: false });
                    designsStore.createIndex('status', 'status', { unique: false });
                    designsStore.createIndex('family_id', 'family_id', { unique: false });
                    designsStore.createIndex('created_at', 'created_at', { unique: false });
                }

                // Create Families Store (for design families)
                if (oldVersion < 3 && !db.objectStoreNames.contains('families')) {
                    console.log('ایجاد جدول خانواده‌ها');
                    const familiesStore = db.createObjectStore('families', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    familiesStore.createIndex('name', 'name', { unique: false });
                    familiesStore.createIndex('representative_design_id', 'representative_design_id', { unique: false });
                    familiesStore.createIndex('created_at', 'created_at', { unique: false });
                }

                // Create Counters Store (for code generation)
                if (oldVersion < 3 && !db.objectStoreNames.contains('counters')) {
                    console.log('ایجاد جدول شمارنده‌ها');
                    const countersStore = db.createObjectStore('counters', { 
                        keyPath: 'type', 
                        autoIncrement: false 
                    });
                    countersStore.createIndex('type', 'type', { unique: true });
                }
            };
        });
    }

    // Generic method to add data to any store
    async addData(storeName, data) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.add(data);

            request.onsuccess = () => {
                console.log(`داده با موفقیت به ${storeName} اضافه شد`);
                resolve(request.result);
            };

            request.onerror = () => {
                console.error(`خطا در اضافه کردن داده به ${storeName}:`, request.error);
                reject(request.error);
            };
        });
    }

    // Generic method to get all data from any store
    async getAllData(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                console.error(`خطا در دریافت داده از ${storeName}:`, request.error);
                reject(request.error);
            };
        });
    }

    // Generic method to get single data by ID from any store
    async getData(storeName, id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(id);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                console.error(`خطا در دریافت داده از ${storeName}:`, request.error);
                reject(request.error);
            };
        });
    }

    // Generic method to update data in any store
    async updateData(storeName, data) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(data);

            request.onsuccess = () => {
                console.log(`داده با موفقیت در ${storeName} به‌روزرسانی شد`);
                resolve(request.result);
            };

            request.onerror = () => {
                console.error(`خطا در به‌روزرسانی داده در ${storeName}:`, request.error);
                reject(request.error);
            };
        });
    }

    // Generic method to delete data from any store
    async deleteData(storeName, id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(id);

            request.onsuccess = () => {
                console.log(`داده با موفقیت از ${storeName} حذف شد`);
                resolve();
            };

            request.onerror = () => {
                console.error(`خطا در حذف داده از ${storeName}:`, request.error);
                reject(request.error);
            };
        });
    }

    // Customer specific methods
    async addCustomer(customerData) {
        console.log('Database: Adding customer:', customerData); // Debug log
        
        // Check if customer with this phone already exists
        const existingCustomer = await this.getCustomerByPhone(customerData.phone);
        if (existingCustomer) {
            console.log('Database: Customer with phone already exists:', existingCustomer);
            throw new Error('مشتری با این شماره تلفن قبلاً ثبت شده است');
        }
        
        const customer = {
            ...customerData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        console.log('Database: Customer data to save:', customer); // Debug log
        const result = await this.addData('customers', customer);
        console.log('Database: Customer added with ID:', result); // Debug log
        return result;
    }

    async getAllCustomers() {
        try {
            const customers = await this.getAllData('customers');
            console.log('Database: getAllCustomers returned:', customers); // Debug log
            return customers;
        } catch (error) {
            console.error('Database: Error getting all customers:', error);
            throw error;
        }
    }

    async getCustomer(customerId) {
        return this.getData('customers', customerId);
    }

    async getCustomerByPhone(phone) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['customers'], 'readonly');
            const store = transaction.objectStore('customers');
            const index = store.index('phone');
            const request = index.get(phone);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async updateCustomer(customerData) {
        customerData.updatedAt = new Date().toISOString();
        return this.updateData('customers', customerData);
    }

    async deleteCustomer(customerId) {
        return this.deleteData('customers', customerId);
    }

    async searchCustomers(query) {
        try {
            console.log('Database: Searching customers with query:', query);
            const customers = await this.getAllCustomers();
            console.log('Database: All customers for search:', customers);
            
            const searchTerm = query.toLowerCase();
            const results = customers.filter(customer => 
                customer.name.toLowerCase().includes(searchTerm) ||
                customer.phone.includes(query) ||
                (customer.city && customer.city.toLowerCase().includes(searchTerm)) ||
                (customer.address && customer.address.toLowerCase().includes(searchTerm))
            );
            
            console.log('Database: Search results:', results);
            return results;
        } catch (error) {
            console.error('Database: Error in searchCustomers:', error);
            throw error;
        }
    }

    async getCustomerOrders(customerId) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['orders'], 'readonly');
            const store = transaction.objectStore('orders');
            const index = store.index('customerId');
            const request = index.getAll(customerId);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    // Orders specific methods
    async addOrder(orderData) {
        const orderNumber = await this.generateOrderNumber();
        const order = {
            ...orderData,
            orderNumber: orderNumber,
            createdAt: new Date().toISOString(),
            status: 'pending'
        };
        return this.addData('orders', order);
    }

    async generateOrderNumber() {
        const orders = await this.getAllOrders();
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        
        // Count orders for today
        const todayOrders = orders.filter(order => {
            const orderDate = new Date(order.orderDate);
            return orderDate.getFullYear() === year && 
                   orderDate.getMonth() === today.getMonth() && 
                   orderDate.getDate() === today.getDate();
        });
        
        const orderCount = todayOrders.length + 1;
        return `${year}${month}${day}${String(orderCount).padStart(3, '0')}`;
    }

    async getAllOrders() {
        return this.getAllData('orders');
    }

    async updateOrder(orderData) {
        return this.updateData('orders', orderData);
    }

    async deleteOrder(orderId) {
        // First delete all order items
        const orderItems = await this.getOrderItemsByOrderId(orderId);
        for (const item of orderItems) {
            await this.deleteOrderItem(item.id);
        }
        return this.deleteData('orders', orderId);
    }

    // Order Items specific methods
    async addOrderItem(itemData) {
        const barcode = await this.generateBarcode();
        const itemCode = await this.generateItemCode();
        const item = {
            ...itemData,
            barcode: barcode,
            itemCode: itemCode,
            createdAt: new Date().toISOString()
        };
        return this.addData('orderItems', item);
    }

    async generateBarcode() {
        // Generate a 12-digit barcode
        let barcode = '';
        for (let i = 0; i < 12; i++) {
            barcode += Math.floor(Math.random() * 10);
        }
        
        // Check if barcode already exists
        const existing = await this.getOrderItemByBarcode(barcode);
        if (existing) {
            return this.generateBarcode(); // Recursive call if exists
        }
        
        return barcode;
    }

    async generateItemCode() {
        const items = await this.getAllOrderItems();
        const itemCount = items.length + 1;
        return `ITM${String(itemCount).padStart(6, '0')}`;
    }

    async getAllOrderItems() {
        return this.getAllData('orderItems');
    }

    async getOrderItemsByOrderId(orderId) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['orderItems'], 'readonly');
            const store = transaction.objectStore('orderItems');
            const index = store.index('orderId');
            const request = index.getAll(orderId);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async getOrderItemByBarcode(barcode) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['orderItems'], 'readonly');
            const store = transaction.objectStore('orderItems');
            const index = store.index('barcode');
            const request = index.get(barcode);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async updateOrderItem(itemData) {
        return this.updateData('orderItems', itemData);
    }

    async deleteOrderItem(itemId) {
        return this.deleteData('orderItems', itemId);
    }

    // Sizes specific methods
    async addSize(sizeData) {
        return this.addData('sizes', sizeData);
    }

    async getAllSizes() {
        return this.getAllData('sizes');
    }

    async saveSize(sizeData) {
        return this.addData('sizes', sizeData);
    }

    async getSize(sizeId) {
        return this.getData('sizes', sizeId);
    }

    async updateSize(sizeData) {
        return this.updateData('sizes', sizeData);
    }

    async deleteSize(sizeId) {
        return this.deleteData('sizes', sizeId);
    }

    // Sets specific methods
    async addSet(setData) {
        return this.addData('sets', setData);
    }

    async getAllSets() {
        return this.getAllData('sets');
    }

    async updateSet(setData) {
        return this.updateData('sets', setData);
    }

    async deleteSet(setId) {
        return this.deleteData('sets', setId);
    }

    // Catalog specific methods (legacy)
    async addCatalogItem(catalogData) {
        return this.addData('catalog', catalogData);
    }

    async getAllCatalogItems() {
        return this.getAllData('catalog');
    }

    async updateCatalogItem(catalogData) {
        return this.updateData('catalog', catalogData);
    }

    async deleteCatalogItem(catalogId) {
        return this.deleteData('catalog', catalogId);
    }

    // Files specific methods
    async addFile(fileData) {
        return this.addData('files', fileData);
    }

    async getAllFiles() {
        return this.getAllData('files');
    }

    async getFile(fileId) {
        return this.getData('files', fileId);
    }

    async getFileByHash(hash) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['files'], 'readonly');
            const store = transaction.objectStore('files');
            const index = store.index('hash');
            const request = index.get(hash);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async updateFile(fileData) {
        return this.updateData('files', fileData);
    }

    async deleteFile(fileId) {
        return this.deleteData('files', fileId);
    }

    // Designs specific methods
    async addDesign(designData) {
        return this.addData('designs', designData);
    }

    async getAllDesigns() {
        return this.getAllData('designs');
    }

    async getDesign(designId) {
        return this.getData('designs', designId);
    }

    async getDesignByCode(code) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['designs'], 'readonly');
            const store = transaction.objectStore('designs');
            const index = store.index('code');
            const request = index.get(code);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async getDesignsByType(type) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['designs'], 'readonly');
            const store = transaction.objectStore('designs');
            const index = store.index('type');
            const request = index.getAll(type);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async getDesignsByStatus(status) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['designs'], 'readonly');
            const store = transaction.objectStore('designs');
            const index = store.index('status');
            const request = index.getAll(status);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async updateDesign(designData) {
        return this.updateData('designs', designData);
    }

    async deleteDesign(designId) {
        return this.deleteData('designs', designId);
    }

    // Families specific methods
    async addFamily(familyData) {
        return this.addData('families', familyData);
    }

    async getAllFamilies() {
        return this.getAllData('families');
    }

    async getFamily(familyId) {
        return this.getData('families', familyId);
    }

    async updateFamily(familyData) {
        return this.updateData('families', familyData);
    }

    async deleteFamily(familyId) {
        return this.deleteData('families', familyId);
    }

    // Counters specific methods
    async getCounter(type) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['counters'], 'readonly');
            const store = transaction.objectStore('counters');
            const request = store.get(type);

            request.onsuccess = () => {
                resolve(request.result ? request.result.value : 0);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async incrementCounter(type) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['counters'], 'readwrite');
            const store = transaction.objectStore('counters');
            const request = store.get(type);

            request.onsuccess = () => {
                const currentValue = request.result ? request.result.value : 0;
                const newValue = currentValue + 1;
                const counterData = { type: type, value: newValue };
                const putRequest = store.put(counterData);
                
                putRequest.onsuccess = () => {
                    resolve(newValue);
                };
                
                putRequest.onerror = () => {
                    reject(putRequest.error);
                };
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    // Combined methods for catalog workflow
    async getDesignWithFile(designId) {
        const design = await this.getDesign(designId);
        if (design && design.file_id) {
            const file = await this.getFile(design.file_id);
            return { ...design, file };
        }
        return design;
    }

    async getAllDesignsWithFiles() {
        const designs = await this.getAllDesigns();
        const files = await this.getAllFiles();
        const fileMap = new Map(files.map(file => [file.id, file]));
        
        return designs.map(design => ({
            ...design,
            file: fileMap.get(design.file_id)
        }));
    }

    async getFamilyWithMembers(familyId) {
        const family = await this.getFamily(familyId);
        if (family) {
            const designs = await this.getAllDesigns();
            const familyDesigns = designs.filter(design => design.family_id === familyId);
            return { ...family, members: familyDesigns };
        }
        return family;
    }

    // Search methods
    async searchOrders(query) {
        const orders = await this.getAllOrders();
        const searchTerm = query.toLowerCase();
        return orders.filter(order => 
            order.customerName.toLowerCase().includes(searchTerm) ||
            order.customerPhone.includes(query) ||
            order.orderType.toLowerCase().includes(searchTerm) ||
            order.orderNumber.includes(query) ||
            order.notes?.toLowerCase().includes(searchTerm)
        );
    }

    async searchOrdersByDate(startDate, endDate) {
        const orders = await this.getAllOrders();
        return orders.filter(order => {
            const orderDate = new Date(order.orderDate);
            return orderDate >= new Date(startDate) && orderDate <= new Date(endDate);
        });
    }

    async searchOrdersByStatus(status) {
        const orders = await this.getAllOrders();
        return orders.filter(order => order.status === status);
    }

    async searchOrderItems(query) {
        const items = await this.getAllOrderItems();
        const searchTerm = query.toLowerCase();
        return items.filter(item => 
            item.barcode.includes(query) ||
            item.itemCode.toLowerCase().includes(searchTerm) ||
            item.itemType.toLowerCase().includes(searchTerm) ||
            item.fabricColor?.toLowerCase().includes(searchTerm) ||
            item.fabricType?.toLowerCase().includes(searchTerm)
        );
    }

    async searchSizes(query) {
        const sizes = await this.getAllSizes();
        return sizes.filter(size => 
            size.name.toLowerCase().includes(query.toLowerCase()) ||
            size.category.toLowerCase().includes(query.toLowerCase())
        );
    }

    async searchSets(query) {
        const sets = await this.getAllSets();
        return sets.filter(set => 
            set.name.toLowerCase().includes(query.toLowerCase()) ||
            set.category.toLowerCase().includes(query.toLowerCase())
        );
    }

    async searchCatalog(query) {
        const catalog = await this.getAllCatalogItems();
        return catalog.filter(item => 
            item.name.toLowerCase().includes(query.toLowerCase()) ||
            item.category.toLowerCase().includes(query.toLowerCase()) ||
            item.description.toLowerCase().includes(query.toLowerCase())
        );
    }

    // Statistics methods
    async getOrderStats() {
        const orders = await this.getAllOrders();
        const total = orders.length;
        const pending = orders.filter(o => o.status === 'pending').length;
        const completed = orders.filter(o => o.status === 'completed').length;
        
        return {
            total,
            pending,
            completed,
            completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
        };
    }

    // Export/Import methods
    async exportData() {
        const data = {
            orders: await this.getAllOrders(),
            sizes: await this.getAllSizes(),
            sets: await this.getAllSets(),
            catalog: await this.getAllCatalogItems(),
            files: await this.getAllFiles(),
            designs: await this.getAllDesigns(),
            families: await this.getAllFamilies(),
            counters: await this.getAllData('counters'),
            customers: await this.getAllCustomers(),
            exportDate: new Date().toISOString()
        };
        return data;
    }

    async importData(data) {
        try {
            if (data.orders) {
                for (const order of data.orders) {
                    await this.addOrder(order);
                }
            }
            if (data.sizes) {
                for (const size of data.sizes) {
                    await this.addSize(size);
                }
            }
            if (data.sets) {
                for (const set of data.sets) {
                    await this.addSet(set);
                }
            }
            if (data.catalog) {
                for (const item of data.catalog) {
                    await this.addCatalogItem(item);
                }
            }
            if (data.customers) {
                for (const customer of data.customers) {
                    await this.addCustomer(customer);
                }
            }
            if (data.files) {
                for (const file of data.files) {
                    await this.addFile(file);
                }
            }
            if (data.designs) {
                for (const design of data.designs) {
                    await this.addDesign(design);
                }
            }
            if (data.families) {
                for (const family of data.families) {
                    await this.addFamily(family);
                }
            }
            if (data.counters) {
                for (const counter of data.counters) {
                    await this.addData('counters', counter);
                }
            }
            return true;
        } catch (error) {
            console.error('خطا در وارد کردن داده:', error);
            return false;
        }
    }

    // Database reset function for testing
    async resetDatabase() {
        return new Promise((resolve, reject) => {
            const deleteRequest = indexedDB.deleteDatabase(this.dbName);
            
            deleteRequest.onsuccess = () => {
                console.log('پایگاه داده پاک شد');
                resolve();
            };
            
            deleteRequest.onerror = () => {
                console.error('خطا در پاک کردن پایگاه داده:', deleteRequest.error);
                reject(deleteRequest.error);
            };
        });
    }

    // Check if database is properly initialized
    async checkDatabaseStatus() {
        try {
            if (!this.db) {
                return { status: 'not_initialized', message: 'Database not initialized' };
            }
            
            const storeNames = Array.from(this.db.objectStoreNames);
            console.log('Database stores:', storeNames);
            
            const hasCustomersStore = storeNames.includes('customers');
            const hasOrdersStore = storeNames.includes('orders');
            
            return {
                status: 'initialized',
                stores: storeNames,
                hasCustomersStore,
                hasOrdersStore,
                version: this.db.version
            };
        } catch (error) {
            return { status: 'error', message: error.message };
        }
    }
}

// Create global database instance
const dbManager = new DatabaseManager();
