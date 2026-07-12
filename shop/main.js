// ==========================================
// 1. Mock Product Database (Shared)
// ==========================================
const PRODUCTS = [
  {
    id: 1,
    title: "Wool Double Trench Coat",
    price: 248000,
    category: "women",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=400",
    description: "최상급 메리노 울 블렌드 소재를 사용하여 우수한 보온성과 드레이프감을 자랑하는 클래식 더블 트렌치코트입니다. 탈부착 가능한 벨트로 실루엣 조절이 용이합니다.",
    sizes: ["S", "M", "L"],
    colors: ["#dcd3c9", "#1a1a1a"]
  },
  {
    id: 2,
    title: "Modern Tailored Suite Jacket",
    price: 389000,
    category: "men",
    image: "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&q=80&w=400",
    description: "정교한 테일러링 기법으로 세련되고 미니멀한 어깨 라인을 잡아주는 포멀 수트 자켓입니다. 이탈리아 프리미엄 원단을 사용해 구김이 적고 터치감이 고급스럽습니다.",
    sizes: ["M", "L", "XL"],
    colors: ["#1e2229", "#2e2528"]
  },
  {
    id: 3,
    title: "Oversized Crisp Cotton Shirt",
    price: 79000,
    category: "women",
    image: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&q=80&w=400",
    description: "60수 고밀도 프리미엄 코튼 소재로 지어져 바스락거리는 쾌적한 감촉이 매력적인 오버사이즈 셔츠입니다. 데일리 레이어드 매칭에 안성맞춤입니다.",
    sizes: ["XS", "S", "M"],
    colors: ["#ffffff", "#8bb4f2"]
  },
  {
    id: 4,
    title: "Minimalist Soft Knit Sweater",
    price: 129000,
    category: "women",
    image: "https://images.unsplash.com/photo-1574169208507-84376144848b?auto=format&fit=crop&q=80&w=400",
    description: "피부에 자극을 주지 않는 파인 메리노 울과 캐시미어를 혼방한 미니멀 디자인 슬릿 니트웨어입니다. 자연스러운 샌드 베이지 색감이 편안한 분위기를 줍니다.",
    sizes: ["S", "M"],
    colors: ["#dfd3bf", "#968b75"]
  },
  {
    id: 5,
    title: "Classic Satin Bomber Jacket",
    price: 189000,
    category: "men",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=400",
    description: "은은한 세미 광택감이 도는 고기능 방수 나일론 재질의 봄버 자켓입니다. 탄탄한 시보리 마감으로 외부 바람을 완벽하게 차단하며 세련된 고프코어 스타일을 연출합니다.",
    sizes: ["L", "XL", "XXL"],
    colors: ["#111111", "#2b3b2a"]
  },
  {
    id: 6,
    title: "Linen Tailored Oatmeal Blazer",
    price: 219000,
    category: "men",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=400",
    description: "통기성이 매우 뛰어난 고밀도 리넨 소재로 한여름에도 쾌적하게 착용 가능한 오트밀 싱글 블레이저입니다. 자연스러운 구김과 텍스처가 매력적입니다.",
    sizes: ["M", "L", "XL"],
    colors: ["#eae3d2", "#4a4947"]
  },
  {
    id: 7,
    title: "Premium Cashmere Knit Scarf",
    price: 89000,
    category: "accessories",
    image: "https://images.unsplash.com/photo-1584030373081-f37b7bb4fa8e?auto=format&fit=crop&q=80&w=400",
    description: "100% 몽골산 순수 캐시미어로 제작되어 깃털처럼 가볍고 온화한 극강의 촉감을 자랑하는 에센셜 머플러입니다. 선물용 패키지와 함께 배송됩니다.",
    sizes: ["FREE"],
    colors: ["#a05a2c", "#472e1f"]
  },
  {
    id: 8,
    title: "Luxury Calfskin Leather Tote",
    price: 320000,
    category: "accessories",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=400",
    description: "부드럽고 튼튼한 풀 그레인 레더를 수작업으로 가공하여 넓은 내부 수납을 겸비한 보스턴/토트 겸용 데일리 백입니다. 내부 스크래치 방지 안감이 내장되어 있습니다.",
    sizes: ["FREE"],
    colors: ["#c18653", "#121212"]
  }
];

// ==========================================
// 2. Shopping Cart Storage Operations (Shared)
// ==========================================
// ==========================================
// 2. 장바구니 로컬스토리지 입출력 및 동기화 함수
// ==========================================
const getCart = () => {
  // 로컬스토리지에서 기존 장바구니 배열 파싱 (비었을 경우 빈 배열 반환)
  const cartRaw = localStorage.getItem('wilo_shop_cart');
  return cartRaw ? JSON.parse(cartRaw) : [];
};

const saveCart = (cart) => {
  // 장바구니 상태 변경 시 로컬스토리지 저장 및 헤더 배지 동기화
  localStorage.setItem('wilo_shop_cart', JSON.stringify(cart));
  updateCartBadge();
};

const updateCartBadge = () => {
  // 상단 헤더 🛒 장바구니 아이콘 옆의 빨간 배지 수량 숫자 업데이트
  const badge = document.querySelector('.cart-badge');
  if (badge) {
    const cart = getCart();
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0); // 전체 수량 총합
    badge.innerText = totalQty;
    badge.style.display = totalQty > 0 ? 'flex' : 'none'; // 수량이 0이면 비노출
  }
};

// 대한민국 원화 포맷팅 함수 (ex: ₩248,000)
const formatPrice = (price) => {
  return "₩" + price.toLocaleString('ko-KR');
};

document.addEventListener('DOMContentLoaded', () => {
  // 페이지 첫 기동 시 장바구니 배지 동기화
  updateCartBadge();

  // 스크롤 시 상단 헤더 미니멀 축소 효과
  const header = document.querySelector('.header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // ==========================================
  // 3. 상품 목록 그리드 동적 렌더러 (카테고리 필터링 포함)
  // ==========================================
  const productGrid = document.getElementById('product-list-grid');
  if (productGrid) {
    const renderProducts = (categoryFilter = "all") => {
      productGrid.innerHTML = "";
      
      // 카테고리 필터값(All / Men / Women / Accessories)에 맞춰 분류 필터링
      const filtered = categoryFilter === "all" 
        ? PRODUCTS 
        : PRODUCTS.filter(p => p.category === categoryFilter);

      filtered.forEach(p => {
        const card = document.createElement('div');
        card.className = "product-card";
        card.innerHTML = `
          <div class="product-img-wrapper">
            <img src="${p.image}" alt="${p.title}">
            <span class="product-badge">${p.category}</span>
          </div>
          <div class="product-meta">
            <span class="product-category">${p.category}</span>
            <h4 class="product-title">${p.title}</h4>
            <span class="product-price">${formatPrice(p.price)}</span>
          </div>
        `;
        
        // Link to detail page on click
        card.addEventListener('click', () => {
          window.location.href = `detail.html?id=${p.id}`;
        });
        
        productGrid.appendChild(card);
      });
    };

    // Category button filters handler
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filterValue = btn.getAttribute('data-filter');
        renderProducts(filterValue);
      });
    });

    // Initial render
    renderProducts("all");
  }

  // ==========================================
  // 4. Detail Page Interactive Controller
  // ==========================================
  const detailPage = document.getElementById('detail-page');
  if (detailPage) {
    // Get product ID from URL query param
    const params = new URLSearchParams(window.location.search);
    const productId = parseInt(params.get('id')) || 1;
    const product = PRODUCTS.find(p => p.id === productId) || PRODUCTS[0];

    // Populate detail elements
    const mainImg = document.getElementById('detail-main-img');
    const title = document.getElementById('detail-title');
    const price = document.getElementById('detail-price');
    const desc = document.getElementById('detail-desc');
    const sizeChips = document.getElementById('size-chips-box');
    const colorChips = document.getElementById('color-chips-box');

    if (mainImg) mainImg.src = product.image;
    if (title) title.innerText = product.title;
    if (price) price.innerText = formatPrice(product.price);
    if (desc) desc.innerText = product.description;

    // 사이즈 옵션 칩 동적 렌더링 및 선택 토글 처리
    if (sizeChips && product.sizes) {
      sizeChips.innerHTML = "";
      product.sizes.forEach((s, idx) => {
        const btn = document.createElement('button');
        btn.className = `chip ${idx === 0 ? 'active' : ''}`; // 첫번째 사이즈 기본 선택 처리
        btn.innerText = s;
        btn.addEventListener('click', () => {
          sizeChips.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
          btn.classList.add('active'); // 클릭 시 활성화 클래스 추가
        });
        sizeChips.appendChild(btn);
      });
    }

    // 컬러 옵션 칩 동적 렌더링 및 선택 토글 처리
    if (colorChips && product.colors) {
      colorChips.innerHTML = "";
      product.colors.forEach((c, idx) => {
        const label = document.createElement('button');
        label.className = `color-chip ${idx === 0 ? 'active' : ''}`; // 첫번째 컬러 기본 선택 처리
        label.innerHTML = `<span style="background-color: ${c}"></span>`;
        label.addEventListener('click', () => {
          colorChips.querySelectorAll('.color-chip').forEach(cc => cc.classList.remove('active'));
          label.classList.add('active'); // 클릭 시 활성화 클래스 추가
        });
        colorChips.appendChild(label);
      });
    }

    // 주문 수량 컨트롤 버튼 증감 처리
    const qtyInput = document.getElementById('detail-qty');
    const qtyMinus = document.getElementById('qty-minus');
    const qtyPlus = document.getElementById('qty-plus');

    if (qtyMinus && qtyPlus && qtyInput) {
      qtyMinus.addEventListener('click', () => {
        let val = parseInt(qtyInput.value) || 1;
        if (val > 1) qtyInput.value = val - 1; // 최소 수량 1 제한
      });
      qtyPlus.addEventListener('click', () => {
        let val = parseInt(qtyInput.value) || 1;
        qtyInput.value = val + 1;
      });
    }

    // Add to Cart Action
    const addToCartBtn = document.getElementById('btn-add-to-cart');
    if (addToCartBtn) {
      addToCartBtn.addEventListener('click', () => {
        const selectedSize = sizeChips ? sizeChips.querySelector('.chip.active').innerText : 'FREE';
        // Mock get color index/hex
        const selectedColor = product.colors[0]; // defaults to first color for simplicity
        const qty = parseInt(qtyInput.value) || 1;

        const cart = getCart();
        // Check if item with same size/id already exists
        const existingIdx = cart.findIndex(item => item.id === product.id && item.size === selectedSize);
        
        if (existingIdx > -1) {
          cart[existingIdx].qty += qty;
        } else {
          cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            size: selectedSize,
            color: selectedColor,
            qty: qty
          });
        }

        saveCart(cart);

        // Success animation feed back
        const originalText = addToCartBtn.innerText;
        addToCartBtn.innerText = "장바구니 추가 완료!";
        addToCartBtn.style.backgroundColor = "var(--accent-coral)";
        
        setTimeout(() => {
          addToCartBtn.innerText = originalText;
          addToCartBtn.style.backgroundColor = "";
        }, 1500);
      });
    }
  }

  // ==========================================
  // 5. Shopping Cart List Page Controller
  // ==========================================
  const cartPage = document.getElementById('cart-page');
  if (cartPage) {
    const tableBody = document.getElementById('cart-table-body');
    const tableWrapper = document.getElementById('cart-table-wrapper');
    const summaryBox = document.getElementById('cart-summary-box');
    const emptyState = document.getElementById('cart-empty-state');

    const renderCartItems = () => {
      const cart = getCart();
      
      if (cart.length === 0) {
        if (tableWrapper) tableWrapper.style.display = 'none';
        if (summaryBox) summaryBox.style.display = 'none';
        if (emptyState) emptyState.style.display = 'block';
        return;
      }

      if (tableWrapper) tableWrapper.style.display = '';
      if (summaryBox) summaryBox.style.display = '';
      if (emptyState) emptyState.style.display = 'none';

      if (tableBody) {
        tableBody.innerHTML = "";
        cart.forEach((item, idx) => {
          const row = document.createElement('tr');
          row.className = "cart-row";
          row.innerHTML = `
            <td>
              <div class="cart-item-info">
                <div class="cart-item-img">
                  <img src="${item.image}" alt="${item.title}">
                </div>
                <div>
                  <h4 class="cart-item-title">${item.title}</h4>
                  <p class="cart-item-meta">Size: ${item.size} / Color: <span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:${item.color}; vertical-align:middle;"></span></p>
                  <button type="button" class="cart-item-remove" data-index="${idx}">삭제하기</button>
                </div>
              </div>
            </td>
            <td class="cart-price-cell">${formatPrice(item.price)}</td>
            <td>
              <div class="qty-wrapper">
                <button type="button" class="qty-btn btn-qty-minus" data-index="${idx}">-</button>
                <input type="text" class="qty-input input-qty-cell" value="${item.qty}" readonly>
                <button type="button" class="qty-btn btn-qty-plus" data-index="${idx}">+</button>
              </div>
            </td>
            <td class="cart-price-cell" style="text-align: right;">${formatPrice(item.price * item.qty)}</td>
          `;
          tableBody.appendChild(row);
        });

        // Add event listeners for quantity modifications and removals
        bindCartEvents();
      }

      calculateCartSummary(cart);
    };

    const bindCartEvents = () => {
      const cart = getCart();

      // Remove buttons
      const removes = tableBody.querySelectorAll('.cart-item-remove');
      removes.forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-index'));
          cart.splice(idx, 1);
          saveCart(cart);
          renderCartItems();
        });
      });

      // Qty Minus
      const minuses = tableBody.querySelectorAll('.btn-qty-minus');
      minuses.forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-index'));
          if (cart[idx].qty > 1) {
            cart[idx].qty -= 1;
            saveCart(cart);
            renderCartItems();
          }
        });
      });

      // Qty Plus
      const pluses = tableBody.querySelectorAll('.btn-qty-plus');
      pluses.forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-index'));
          cart[idx].qty += 1;
          saveCart(cart);
          renderCartItems();
        });
      });
    };

    const calculateCartSummary = (cart) => {
      const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
      const shipping = subtotal > 100000 ? 0 : 3000;
      const total = subtotal + shipping;

      const subtotalText = document.getElementById('sum-subtotal');
      const shippingText = document.getElementById('sum-shipping');
      const totalText = document.getElementById('sum-total');

      if (subtotalText) subtotalText.innerText = formatPrice(subtotal);
      if (shippingText) shippingText.innerText = shipping === 0 ? "FREE" : formatPrice(shipping);
      if (totalText) totalText.innerText = formatPrice(total);
    };

    // Initial load
    renderCartItems();
  }
});
