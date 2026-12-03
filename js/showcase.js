    (() => {
      // Local Himalay product cutouts replace the original demo clothing photos.
      const px = (file, w) => file;

      const CUTS = [
        'images/gallery/item-1.webp',
        'images/gallery/item-2.webp',
        'images/gallery/item-3.webp',
        'images/gallery/item-4.webp',
        'images/gallery/item-5.webp',
        'images/gallery/item-6.webp',
        'images/gallery/item-7.webp',
        'images/gallery/item-8.webp',
        'images/gallery/item-9.webp'
      ];

      const ONE = ['One size'];

      const LOOKS = [
        {
          name: 'Bathroom Set',
          foot: .0501,
          tags: [[50, 58]],
          items: [
            { name: 'Super Jumbo Bathroom Set', kind: 'Bath Collection', price: 0, sizes: ONE }
          ]
        },
        {
          name: 'PP Containers',
          foot: .0501,
          tags: [[50, 58]],
          items: [
            { name: 'PP Storage Containers, 6-Piece Set', kind: 'Storage', price: 0, sizes: ONE }
          ]
        },
        {
          name: 'PET Container',
          foot: .0656,
          tags: [[50, 58]],
          items: [
            { name: 'PET Container with Spoon Set', kind: 'Pantry', price: 0, sizes: ONE }
          ]
        },
        {
          name: 'Fridge Bottle',
          foot: .0582,
          tags: [[50, 58]],
          items: [
            { name: 'Premium Fridge Drinkware Bottle', kind: 'Drinkware', price: 0, sizes: ONE }
          ]
        },
        {
          name: 'Himalay Patla',
          foot: .065,
          tags: [[50, 58]],
          items: [
            { name: 'Himalay Bathroom Patla Stool', kind: 'Bathroom', price: 0, sizes: ONE }
          ]
        },
        {
          name: 'Storage Rack',
          foot: .047,
          tags: [[50, 58]],
          items: [
            { name: 'Multi-Tier Round Storage Rack', kind: 'Storage', price: 0, sizes: ONE }
          ]
        },
        {
          name: 'Household Jug',
          foot: .0377,
          tags: [[50, 58]],
          items: [
            { name: 'Household Aquvo 4L Water Jug', kind: 'Water Jug', price: 0, sizes: ONE }
          ]
        },
        {
          name: 'Commercial Jug',
          foot: .0891,
          tags: [[50, 58]],
          items: [
            { name: 'Heavy Duty 12L Commercial Water Jug', kind: 'Water Jug', price: 0, sizes: ONE }
          ]
        },
        {
          name: 'Water Dispenser',
          foot: .0588,
          tags: [[50, 58]],
          items: [
            { name: 'Plain Water Dispenser, 8 Ltr.', kind: 'Dispenser', price: 0, sizes: ONE }
          ]
        }
      ];

      const money = v => v ? '$' + (Math.round(v * 100) / 100).toFixed(v % 1 ? 2 : 0) : 'Price on request';
      const pad = n => String(n).padStart(2, '0');
      const mod = (n, m) => ((n % m) + m) % m;
      const shortest = (target, from) => mod(target - from + 4.5, 9) - 4.5;
      const wrapAngle = rad => {
        let a = (rad + Math.PI) % (2 * Math.PI);
        if (a <= 0) a += 2 * Math.PI;
        return a - Math.PI;
      };

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const matchFine = window.matchMedia('(hover: hover) and (pointer: fine)');

      // Elements
      const deck = document.getElementById('deck');
      const stage = document.getElementById('stage');
      const crowd = document.getElementById('crowd');
      const labelsContainer = document.getElementById('labels');
      const loopRing = document.getElementById('loopRing');
      const liveEl = document.getElementById('live');
      const nowEl = document.getElementById('now');
      const nowIdx = document.getElementById('nowIdx');
      const nowTotal = document.getElementById('nowTotal');
      const nowName = document.getElementById('nowName');
      const autoBtn = document.getElementById('auto');
      const piecesEl = document.getElementById('pieces');
      const shopBtn = document.getElementById('shop');
      const drawerBtn = document.getElementById('drawerBtn');
      const drawerEl = document.getElementById('drawer');
      const drawerClose = document.getElementById('drawerClose');
      const drawerList = document.getElementById('drawerList');
      const viewToggle = document.querySelector('.deck__view');
      const focusEl = document.getElementById('focus');
      const focusTop = focusEl.querySelector('.focus__top');
      const focusNum = document.getElementById('focusNum');
      const focusName = document.getElementById('focusName');
      const focusClose = document.getElementById('focusClose');
      const focusStage = document.getElementById('focusStage');
      const focusHint = focusEl.querySelector('.focus__hint');
      const slipEl = document.getElementById('slip');
      const slipLookEl = document.getElementById('slipLook');
      const linesEl = document.getElementById('lines');
      const msgEl = document.getElementById('msg');
      const sumSubEl = document.getElementById('sumSub');
      const sumOffEl = document.getElementById('sumOff');
      const sumTotalEl = document.getElementById('sumTotal');
      const ctaBtn = document.getElementById('cta');
      const toastEl = document.getElementById('toast');
      const followEl = document.getElementById('follow');
      const followIn = followEl ? followEl.querySelector('.follow__in') : null;
      const bagBtn = document.querySelector('.bagbtn');

      // State
      let active = 0;
      let pos = reducedMotion ? 0 : -1.15;
      let goal = 0;
      let vel = 0;
      // Ring spring: critically damped (no overshoot). STIFF 38 ≈ 0.75s to settle one
      // step; it was 95 (≈0.35s), which made the ring whip round. MAX_VEL caps speed in
      // slots/second so multi-slot jumps glide instead of spinning.
      const STIFF = 38;
      const DAMP = 2 * Math.sqrt(STIFF);
      const MAX_VEL = 3.2;

      let rafPending = false;
      let lastTickTime = 0;
      let stageVisible = true;
      let dirty = true;
      let gridOpen = false;
      let focusOpen = false;
      let drawerOpen = false;
      let autoplay = !reducedMotion;
      let autoTimer = null;
      let animTimer = null;
      let slipHover = false;
      let bagCount = 0;
      let dragEndTime = 0;
      let wheelSnapTimer = null;
      let wheelBase = 0;
      let toastTimer = null;

      // Stage geometry
      let W = 0, H = 0, mobile = false;
      let topPad = 136, bottomPad = 120;
      let modelH = 560, w = 840;
      const MODEL_AR = 3 / 2; // slot width / height
      let dragPx = 120;

      // Cart state: [lookIdx][itemIdx]
      const cartState = LOOKS.map(look =>
        look.items.map(item => ({
          added: false,
          size: item.sizes[1] || item.sizes[0],
          touched: item.sizes.length === 1
        }))
      );

      // Product selection state
      let selectedProductIdx = 0;

      // Follow cursor state
      let followRaf = false;
      let curX = 0, curY = 0;
      let targetX = 0, targetY = 0;
      let followInitialized = false;

      if (followEl) {
        followEl.remove();
      }

      // Build models
      const bodies = [];
      const labels = [];

      LOOKS.forEach((look, i) => {
        const model = document.createElement('div');
        model.className = 'model';
        model.style.setProperty('--foot', look.foot);

        const fig = document.createElement('div');
        fig.className = 'model__fig';

        const shadow = document.createElement('span');
        shadow.className = 'model__shadow';
        shadow.setAttribute('aria-hidden', 'true');
        fig.appendChild(shadow);

        const smallUrl = px(CUTS[i], 571);
        const largeUrl = px(CUTS[i], 914);

        const img = document.createElement('img');
        img.className = 'model__pic';
        img.src = largeUrl;
        img.srcset = `${smallUrl} 571w, ${largeUrl} 914w`;
        img.sizes = '(max-width: 809px) 240px, 360px';
        img.alt = look.name;
        img.draggable = false;
        img.decoding = 'async';
        if (i === 0) {
          img.setAttribute('fetchpriority', 'high');
        }
        fig.appendChild(img);

        const hit = document.createElement('button');
        hit.type = 'button';
        hit.className = 'model__hit';
        hit.tabIndex = i === 0 ? 0 : -1;
        hit.dataset.i = i;
        hit.setAttribute('aria-label', `Look ${pad(i + 1)}: ${look.name}`);
        fig.appendChild(hit);

        model.appendChild(fig);
        crowd.appendChild(model);
        bodies.push(model);

        // Grid label
        const lbl = document.createElement('span');
        lbl.className = 'deck__label cap';
        lbl.style.setProperty('--i', i);
        lbl.innerHTML = `${pad(i + 1)}&nbsp;&nbsp;${look.name}`;
        labelsContainer.appendChild(lbl);
        labels.push(lbl);

      });

      // Products Catalog List
      const PRODUCTS = [
        { name: 'Flower Pattern Container', count: '' },
        { name: 'Himalay Cool 8', count: '' },
        { name: 'Plain Water Dispenser – 8 Ltr.', count: '' },
        { name: 'Plain Water Dispenser(02) – 8 Ltr.', count: '' },
        { name: 'Flower Pattern Dispenser – 8 Ltr.', count: '' },
        { name: 'Plain Water Dispenser – 10 Ltr.', count: '' },
        { name: 'Flower Pattern Dispenser – 10 Ltr.', count: '' },
        { name: 'Pedal Dustbin', count: '(7 products)' },
        { name: 'Himalay Patla', count: '(6 products)' },
        { name: 'Premium Pet Bottle', count: '(6 products)' },
        { name: 'Himalay Bucket', count: '(5 products)' },
        { name: 'Himalay Rack', count: '(5 products)' },
        { name: 'Premium Water Dispenser', count: '(5 products)' },
        { name: 'Bucket Set', count: '(4 products)' },
        { name: 'Deluxe Bucket Set', count: '(4 products)' },
        { name: 'Bath Tub', count: '(3 products)' },
        { name: 'Bathroom Stool', count: '(3 products)' },
        { name: 'Bathroom Tubler', count: '(3 products)' },
        { name: 'Himalay Cool 8', count: '(3 products)' },
        { name: 'Himalay Cool 12', count: '(3 products)' },
        { name: 'Premium Water Jugs', count: '(3 products)' },
        { name: 'Water Dispenser', count: '(3 products)' },
        { name: 'Instuleted Hot Pot', count: '(2 products)' },
        { name: 'Jumbo Container Set', count: '(1 product)' },
        { name: 'Pet Container with Spoon Set', count: '(1 product)' }
      ];

      PRODUCTS.forEach((prod, i) => {
        const li = document.createElement('li');
        li.style.setProperty('--i', i);
        li.innerHTML = `
          <button type="button" class="drawer__item" data-i="${i}" aria-current="${i === 0 ? 'true' : 'false'}">
            <span class="cap">${pad(i + 1)}</span>
            <span class="drawer__name">${prod.name}</span>
            <span class="drawer__meta cap">${prod.count}</span>
          </button>
        `;
        drawerList.appendChild(li);
      });

      // Measurement
      function measure() {
        W = stage.clientWidth;
        H = stage.clientHeight;
        mobile = window.innerWidth < 810;
        bottomPad = mobile ? 150 : 104;
        topPad = 116;
        modelH = Math.max(200, Math.round((H - bottomPad - 18 - topPad) / 0.98));
        stage.style.setProperty('--model-h', `${modelH}px`);
        w = modelH * MODEL_AR;
        dragPx = Math.max(mobile ? 90 : 120, W * 0.3);

        if (gridOpen) {
          layoutGrid();
        }
        dirty = true;
        kick();
      }

      const ro = new ResizeObserver(() => measure());
      ro.observe(stage);

      const io = new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1];
        stageVisible = entry.isIntersecting;
        if (stageVisible) {
          kick();
          scheduleAuto();
        }
      }, { threshold: 0.1 });
      io.observe(stage);

      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
          kick();
          scheduleAuto();
        }
      });

      // Placement
      function place(b, x, y, s, op, blur, z) {
        if (x + (w * s) / 2 < -4 || x - (w * s) / 2 > W + 4) {
          op = 0;
        }
        b.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - H).toFixed(1)}px, 0) translateX(-50%) scale(${s.toFixed(4)})`;
        b.style.zIndex = z;
        b.style.filter = blur > 0.05 ? `blur(${blur.toFixed(1)}px)` : 'none';

        const opStr = op.toFixed(3);
        if (b.dataset.lastOp !== opStr) {
          b.dataset.lastOp = opStr;
          b.style.opacity = opStr;
          b.style.visibility = op < 0.01 ? 'hidden' : 'visible';
          b.style.pointerEvents = op < 0.5 ? 'none' : 'auto';
        }
      }

      function layoutRing() {
        const STEP = 2 * Math.PI / 9;
        const cx = W * 0.5;
        const cy = topPad + (H - topPad - bottomPad) * 0.5 + 6;
        const ry = (H - topPad - bottomPad) * (mobile ? 0.34 : 0.37);
        const rx = Math.min(W * (mobile ? 0.30 : 0.34), ry * (mobile ? 1.3 : 2.1));
        // front item: as big as the stage allows without spilling sideways
        const frontH = Math.min(H * (mobile ? 0.25 : 0.32), (W * (mobile ? 0.52 : 0.34)) / MODEL_AR);
        const front = frontH / modelH;

        stage.style.setProperty('--loop-y', `${(cy - frontH * 0.5 - 6).toFixed(1)}px`);
        stage.style.setProperty('--ring-y', `${cy.toFixed(1)}px`);
        loopRing.style.width = `${(2 * rx).toFixed(1)}px`;
        loopRing.style.height = `${(2 * ry).toFixed(1)}px`;

        for (let i = 0; i < 9; i++) {
          const a = wrapAngle((i - pos) * STEP);
          const depth = (1 + Math.cos(a)) / 2;
          const dist = Math.abs(a) / STEP;
          const near = Math.max(0, Math.min(1, 1 - dist));
          const s = front * (0.5 + 0.5 * depth) * (1 + 0.14 * near);
          const x = cx + rx * Math.sin(a);
          const y = cy + ry * Math.cos(a) + modelH * s * 0.08;
          const blur = Math.max(0, (1 - depth) * 2.2 - 0.3);
          const z = Math.round(depth * 1000) + 10;
          place(bodies[i], x, y, s, 1, blur, z);
        }
      }

      function layoutGrid() {
        const top = mobile ? 72 : 80;
        const rowH = (H - (mobile ? 104 : 96) - top) / 3;
        const colW = W / 3;
        const s = Math.min(rowH - 40, (colW * 0.92) / MODEL_AR) / modelH;

        for (let i = 0; i < 9; i++) {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const x = colW * (col + 0.5);
          const y = top + rowH * (row + 1) - 32;
          place(bodies[i], x, y, s, 1, 0, 10 + row);
          labels[i].style.transform = `translate3d(${x.toFixed(1)}px, ${(y + 12).toFixed(1)}px, 0) translateX(-50%)`;
        }
      }

      // Spring animation loop
      function kick() {
        if (!rafPending && stageVisible) {
          rafPending = true;
          lastTickTime = performance.now();
          requestAnimationFrame(tick);
        }
      }

      function tick(t) {
        rafPending = false;
        if (!stageVisible) return;

        const dt = lastTickTime ? Math.min(0.034, (t - lastTickTime) / 1000) : 1 / 60;
        lastTickTime = t;

        if (reducedMotion) {
          pos = goal;
          vel = 0;
        } else {
          const h = dt / 3;
          for (let step = 0; step < 3; step++) {
            const acc = -STIFF * (pos - goal) - DAMP * vel;
            vel += acc * h;
            if (!isDragging) vel = Math.max(-MAX_VEL, Math.min(MAX_VEL, vel));
            pos += vel * h;
          }
          if (Math.abs(pos - goal) <= 5e-4 && Math.abs(vel) <= 5e-4) {
            pos = goal;
            vel = 0;
          }
        }

        const moving = (pos !== goal || vel !== 0);
        deck.classList.toggle('is-moving', moving || isDragging);

        if (!gridOpen) {
          if (moving || dirty || isDragging) {
            layoutRing();
            dirty = false;
          }
        }

        if (moving || isDragging) {
          rafPending = true;
          requestAnimationFrame(tick);
        }
      }

      // Active look & navigation
      function setActive(i, quiet = false) {
        i = mod(i, 9);
        if (i === active && !dirty) return;
        active = i;

        bodies.forEach((b, idx) => {
          const hit = b.querySelector('.model__hit');
          if (hit) hit.tabIndex = (idx === active) ? 0 : -1;
        });

        drawerList.querySelectorAll('.drawer__item').forEach((btn, idx) => {
          btn.setAttribute('aria-current', idx === selectedProductIdx ? 'true' : 'false');
        });

        labels.forEach((lbl, idx) => {
          lbl.classList.toggle('is-on', idx === active);
        });

        nowIdx.textContent = pad(active + 1);
        nowName.textContent = LOOKS[active].name;

        if (!quiet) {
          liveEl.textContent = `Look ${active + 1}: ${LOOKS[active].name}`;

          if (!reducedMotion) {
            stage.classList.remove('is-glint');
            void stage.offsetWidth;
            stage.classList.add('is-glint');

            nowEl.classList.remove('is-swap');
            void nowEl.offsetWidth;
            nowEl.classList.add('is-swap');
          }

          if (focusOpen) {
            closeFocus();
          }
        }

        renderSlip();
        renderPieces(!quiet && !reducedMotion);
        scheduleAuto();
      }

      function goTo(g) {
        goal = g;
        setActive(mod(Math.round(g), 9));
        kick();
      }

      function next() {
        goTo(Math.round(goal) + 1);
      }

      function prev() {
        goTo(Math.round(goal) - 1);
      }

      function jumpTo(i) {
        goTo(Math.round(goal) + shortest(i, active));
      }

      // Autoplay
      function scheduleAuto() {
        clearTimeout(autoTimer);
        if (!autoplay) return;
        autoTimer = setTimeout(() => {
          if (
            autoplay &&
            stageVisible &&
            !isDragging &&
            !document.hidden &&
            !slipHover &&
            !focusOpen &&
            !gridOpen &&
            !drawerOpen
          ) {
            next();
          } else {
            scheduleAuto();
          }
        }, 5000);
      }

      function setAutoplay(on) {
        autoplay = on;
        deck.classList.toggle('is-playing', on);
        autoBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        scheduleAuto();
      }

      function stopAuto() {
        setAutoplay(false);
      }

      autoBtn.addEventListener('click', () => {
        setAutoplay(!autoplay);
      });

      slipEl.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') slipHover = true;
      });
      slipEl.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'mouse') slipHover = false;
      });

      // Pieces rendering
      function renderPieces(animate = true) {
        piecesEl.innerHTML = '';
        const look = LOOKS[active];
        const pieceUrl = px(CUTS[active], 600);

        look.items.forEach((item, k) => {
          const p = k + 1;
          const li = document.createElement('li');
          li.style.setProperty('--i', p);

          li.innerHTML = `
            <button type="button" class="piece" data-p="${p}" aria-label="${item.name}, ${money(item.price)}">
              <span class="piece__img">
                <span style="background-image:url('${pieceUrl}'); background-size:contain; background-position:center; background-repeat:no-repeat;"></span>
              </span>
              <span class="piece__meta">
                <span class="piece__name">${item.name}</span>
                <span class="piece__price">${money(item.price)}</span>
              </span>
            </button>
          `;
          piecesEl.appendChild(li);
        });

        if (animate && !reducedMotion) {
          piecesEl.classList.remove('is-in');
          void piecesEl.offsetWidth;
          piecesEl.classList.add('is-in');
        } else {
          piecesEl.classList.remove('is-in');
        }
      }

      piecesEl.addEventListener('click', (e) => {
        const pieceBtn = e.target.closest('.piece');
        if (pieceBtn) {
          const p = parseInt(pieceBtn.dataset.p, 10);
          openFocus();
          setHot(p, true);
        }
      });

      shopBtn.addEventListener('click', () => {
        openFocus();
      });

      // Drag / fling
      let isDragging = false;
      let startX = 0, startY = 0;
      let startGoal = 0;
      let pointerId = null;
      let trail = [];
      let abandoned = false;

      stage.addEventListener('pointerdown', (e) => {
        if (focusOpen || gridOpen || e.button !== 0) return;
        startX = e.clientX;
        startY = e.clientY;
        startGoal = goal;
        pointerId = e.pointerId;
        trail = [{ x: e.clientX, t: performance.now() }];
        isDragging = false;
        abandoned = false;
      });

      window.addEventListener('pointermove', (e) => {
        // Follow cursor tracking
        if (matchFine.matches && followEl) {
          const rect = stage.getBoundingClientRect();
          targetX = e.clientX - rect.left;
          targetY = e.clientY - rect.top;

          if (!followInitialized) {
            curX = targetX;
            curY = targetY;
            followInitialized = true;
            followIn.classList.add('is-on');
            followEl.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
          } else {
            kickFollow();
          }

          // Update follow states
          if (focusOpen) {
            const onPin = e.target.closest('.tag') || e.target.closest('#focusClose');
            followIn.classList.toggle('is-pin', !!onPin);
          } else {
            followIn.classList.remove('is-pin');
            if (isDragging) {
              followIn.classList.remove('is-view', 'is-link');
            } else {
              const hit = e.target.closest('.model__hit');
              if (hit) {
                const hitIdx = parseInt(hit.dataset.i, 10);
                if (gridOpen) {
                  followIn.classList.add('is-view');
                  followIn.classList.remove('is-link');
                } else {
                  const isFront = (shortest(hitIdx, Math.round(goal)) === 0);
                  if (isFront) {
                    followIn.classList.add('is-view');
                    followIn.classList.remove('is-link');
                  } else {
                    followIn.classList.add('is-link');
                    followIn.classList.remove('is-view');
                  }
                }
              } else {
                followIn.classList.remove('is-view', 'is-link');
              }
            }
          }
        }

        if (e.pointerId !== pointerId) return;
        if (e.pointerType === 'mouse' && e.buttons !== 1) {
          endDrag(e);
          return;
        }

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        if (!isDragging && !abandoned) {
          if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
            abandoned = true;
          } else if (Math.abs(dx) > 8 && Math.abs(dx) > 1.2 * Math.abs(dy)) {
            isDragging = true;
            deck.classList.add('is-dragging');
            try {
              stage.setPointerCapture(pointerId);
            } catch (err) {}
            stopAuto();
          }
        }

        if (isDragging) {
          trail.push({ x: e.clientX, t: performance.now() });
          if (trail.length > 6) trail.shift();
          goal = startGoal - dx / dragPx;
          setActive(mod(Math.round(goal), 9));
          kick();
        }
      });

      function endDrag(e) {
        if (e.pointerId !== pointerId) return;
        if (isDragging) {
          try {
            stage.releasePointerCapture(pointerId);
          } catch (err) {}
          deck.classList.remove('is-dragging');

          const first = trail[0];
          const last = trail[trail.length - 1];
          const dt = last.t - first.t;
          const v = dt > 0 ? (last.x - first.x) / dt : 0;
          const base = Math.round(startGoal);
          const totalDx = e.clientX - startX;

          let target = base;
          if (mobile) {
            if (Math.abs(totalDx) > 30 || Math.abs(v) > 0.3) {
              target = base + (totalDx < 0 ? 1 : -1);
            } else {
              target = base;
            }
          } else {
            target = Math.round(goal - (v * 160) / dragPx);
            if (target === base && Math.abs(v) > 0.3) {
              target = base + (v < 0 ? 1 : -1);
            }
            target = Math.max(base - 2, Math.min(base + 2, target));
          }
          goTo(target);
          dragEndTime = performance.now();
          isDragging = false;
        }
        pointerId = null;
        abandoned = false;
      }

      window.addEventListener('pointerup', endDrag);
      window.addEventListener('pointercancel', endDrag);

      stage.addEventListener('pointerleave', () => {
        if (followIn) {
          followIn.classList.remove('is-on', 'is-view', 'is-link');
          followInitialized = false;
        }
      });

      function kickFollow() {
        if (!followRaf && matchFine.matches && followEl) {
          followRaf = true;
          requestAnimationFrame(tickFollow);
        }
      }

      function tickFollow() {
        followRaf = false;
        const lerp = reducedMotion ? 1 : 0.18;
        curX += (targetX - curX) * lerp;
        curY += (targetY - curY) * lerp;
        followEl.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;

        const dist = Math.hypot(targetX - curX, targetY - curY);
        if (dist >= 0.4 && matchFine.matches) {
          followRaf = true;
          requestAnimationFrame(tickFollow);
        }
      }

      // Clicks on stage
      stage.addEventListener('click', (e) => {
        if (performance.now() - dragEndTime < 60) return;
        const hit = e.target.closest('.model__hit');
        if (!hit) return;
        const i = parseInt(hit.dataset.i, 10);
        if (gridOpen) {
          goal = pos = i;
          vel = 0;
          setActive(i);
          openFocus();
        } else {
          const d = shortest(i, Math.round(goal));
          if (d === 0) {
            openFocus();
          } else {
            stopAuto();
            goTo(Math.round(goal) + d);
          }
        }
      });

      // Wheel
      stage.addEventListener('wheel', (e) => {
        if (focusOpen || gridOpen) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          e.preventDefault();
          // Smooth scroll: the ring follows the trackpad/wheel continuously, then
          // snaps to the nearest look once the gesture (incl. momentum) goes quiet.
          // One gesture moves at most one look either way, so a flick can't spin it.
          if (!wheelSnapTimer) { wheelBase = Math.round(goal); stopAuto(); }
          const px = e.deltaMode === 1 ? e.deltaX * 16 : e.deltaMode === 2 ? e.deltaX * W : e.deltaX;
          const step = Math.max(-40, Math.min(40, px)) / (dragPx * 2);
          goal = Math.max(wheelBase - 1, Math.min(wheelBase + 1, goal + step));
          setActive(mod(Math.round(goal), 9));
          kick();
          clearTimeout(wheelSnapTimer);
          wheelSnapTimer = setTimeout(() => {
            wheelSnapTimer = null;
            goTo(Math.round(goal));
          }, 160);
        }
      }, { passive: false });

      // Keyboard
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (focusOpen) {
            closeFocus();
          } else if (drawerOpen) {
            setDrawer(false);
          }
          return;
        }
        if (document.activeElement === stage) {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            stopAuto();
            next();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            stopAuto();
            prev();
          } else if (e.key === 'ArrowDown' && gridOpen) {
            e.preventDefault();
            stopAuto();
            jumpTo(active + 3);
          } else if (e.key === 'ArrowUp' && gridOpen) {
            e.preventDefault();
            stopAuto();
            jumpTo(active - 3);
          } else if (e.key === 'Enter' && !focusOpen) {
            e.preventDefault();
            if (gridOpen) {
              goal = pos = active;
              vel = 0;
            }
            openFocus();
          }
        }
      });

      // View toggle (Ring / Grid)
      function setGrid(on) {
        if (gridOpen === on || focusOpen) return;
        stopAuto();
        gridOpen = on;

        const STEP = 2 * Math.PI / 9;
        for (let i = 0; i < 9; i++) {
          const a = wrapAngle((i - pos) * STEP);
          const ringIdx = Math.round((Math.abs(a) / Math.PI) * 4);
          const d = (ringIdx * (on ? 0.32 : 0.24)).toFixed(3) + 's';
          bodies[i].style.setProperty('--d', d);
        }

        deck.classList.add('is-anim');
        clearTimeout(animTimer);
        animTimer = setTimeout(() => {
          deck.classList.remove('is-anim');
        }, reducedMotion ? 0 : 1700);

        deck.classList.toggle('is-grid', on);
        document.querySelector('.deck__vbtn[data-v="ring"]').setAttribute('aria-pressed', on ? 'false' : 'true');
        document.querySelector('.deck__vbtn[data-v="grid"]').setAttribute('aria-pressed', on ? 'true' : 'false');
        stage.setAttribute('aria-roledescription', on ? 'grid of looks' : 'carousel');

        if (on) {
          layoutGrid();
        } else {
          bodies.forEach(b => delete b.dataset.lastOp);
          dirty = true;
          layoutRing();
        }
      }

      viewToggle.addEventListener('click', (e) => {
        const btn = e.target.closest('.deck__vbtn');
        if (btn) {
          setGrid(btn.dataset.v === 'grid');
        }
      });

      // Focus view (FLIP)
      let activeFocusModel = null;

      function openFocus() {
        if (focusOpen) return;
        stopAuto();
        clearHot();
        if (drawerOpen) setDrawer(false);

        focusNum.textContent = pad(active + 1) + '.';
        focusName.textContent = LOOKS[active].name;

        const srcFig = bodies[mod(Math.round(goal), 9)].querySelector('.model__fig');
        const srcRect = srcFig.getBoundingClientRect();
        const stageRect = focusStage.getBoundingClientRect();
        const h = Math.max(160, Math.min(stageRect.height, stageRect.width / MODEL_AR));

        const focusModel = document.createElement('div');
        focusModel.className = 'focus__model';
        focusModel.style.setProperty('--model-h', `${h.toFixed(1)}px`);
        focusModel.style.setProperty('--foot', LOOKS[active].foot);

        const fig = document.createElement('div');
        fig.className = 'model__fig';

        const shadow = document.createElement('span');
        shadow.className = 'model__shadow';
        shadow.setAttribute('aria-hidden', 'true');
        fig.appendChild(shadow);

        const smallUrl = px(CUTS[active], 571);
        const largeUrl = px(CUTS[active], 914);
        const img = document.createElement('img');
        img.className = 'model__pic';
        img.src = largeUrl;
        img.srcset = `${smallUrl} 571w, ${largeUrl} 914w`;
        img.sizes = '(max-width: 809px) 240px, 360px';
        img.alt = LOOKS[active].name;
        img.draggable = false;
        img.decoding = 'async';
        fig.appendChild(img);

        const tags = document.createElement('div');
        tags.className = 'tags';

        LOOKS[active].items.forEach((item, k) => {
          const p = k + 1;
          const tagPos = LOOKS[active].tags[k];
          const tagBtn = document.createElement('button');
          tagBtn.type = 'button';
          tagBtn.className = 'tag';
          tagBtn.dataset.p = p;
          tagBtn.style.left = `${tagPos[0]}%`;
          tagBtn.style.top = `${tagPos[1]}%`;
          tagBtn.style.setProperty('--pi', p);
          tagBtn.setAttribute('aria-label', `${pad(p)}: ${item.name}, ${money(item.price)}`);

          tagBtn.innerHTML = `
            <span class="dotnum">${pad(p)}</span>
            <span class="tag__tip">
              <b>${item.name}</b>
              <span>${money(item.price)}</span>
            </span>
          `;
          tags.appendChild(tagBtn);
        });

        fig.appendChild(tags);
        focusModel.appendChild(fig);
        focusStage.appendChild(focusModel);
        activeFocusModel = focusModel;

        focusOpen = true;
        deck.classList.add('is-focus');
        focusEl.setAttribute('aria-hidden', 'false');
        slipEl.setAttribute('aria-hidden', 'false');

        if (!reducedMotion) {
          const dstRect = focusModel.getBoundingClientRect();
          const dx = srcRect.left - dstRect.left;
          const dy = srcRect.bottom - dstRect.bottom;
          const ds = srcRect.height / dstRect.height;

          focusModel.style.transition = 'none';
          focusModel.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${ds.toFixed(4)})`;
          void focusModel.offsetWidth;
          focusModel.style.transition = '';
          focusModel.style.transform = '';
        }

        focusClose.focus({ preventScroll: true });
      }

      function closeFocus() {
        if (!focusOpen || !activeFocusModel) return;
        const modelToClose = activeFocusModel;
        activeFocusModel = null;

        if (!reducedMotion) {
          const ringFig = bodies[mod(Math.round(goal), 9)].querySelector('.model__fig');
          const curDst = ringFig.getBoundingClientRect();
          const modelRect = modelToClose.getBoundingClientRect();
          const dx = curDst.left - modelRect.left;
          const dy = curDst.bottom - modelRect.bottom;
          const ds = curDst.height / modelRect.height;
          modelToClose.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${ds.toFixed(4)})`;
        }

        focusOpen = false;
        deck.classList.remove('is-focus');
        focusEl.setAttribute('aria-hidden', 'true');
        slipEl.setAttribute('aria-hidden', 'true');
        clearHot();

        setTimeout(() => {
          modelToClose.remove();
        }, reducedMotion ? 0 : 950);

        if (document.activeElement && (focusEl.contains(document.activeElement) || slipEl.contains(document.activeElement))) {
          stage.focus({ preventScroll: true });
        }
      }

      focusClose.addEventListener('click', closeFocus);

      focusStage.addEventListener('click', (e) => {
        if (e.target.closest('.tag')) return;
        if (e.target.closest('.model__fig')) return;
        closeFocus();
      });

      // Tooltips & Hot linking
      function clearHot() {
        document.querySelectorAll('.is-hot').forEach(el => el.classList.remove('is-hot'));
      }

      function fitTip(tag) {
        const tip = tag.querySelector('.tag__tip');
        if (!tip) return;
        tip.classList.remove('is-flip', 'is-below');
        tip.style.removeProperty('--dx');

        const tagRect = tag.getBoundingClientRect();
        const tipRect = tip.getBoundingClientRect();
        const sRect = focusStage.getBoundingClientRect();
        const tipWidth = tipRect.width;

        if (tagRect.right + tipWidth <= sRect.right - 8) {
          // stays right
        } else if (tagRect.left - tipWidth >= sRect.left + 8) {
          tip.classList.add('is-flip');
        } else {
          tip.classList.add('is-below');
          const half = Math.min(tipWidth, sRect.width - 16) / 2;
          const tagCenter = tagRect.left + tagRect.width / 2;
          const clampedCenter = Math.max(sRect.left + 8 + half, Math.min(sRect.right - 8 - half, tagCenter));
          const dx = clampedCenter - tagCenter;
          tip.style.setProperty('--dx', `${dx.toFixed(1)}px`);
        }
      }

      function setHot(p, scroll = false) {
        clearHot();
        if (!p) return;

        const tag = focusStage.querySelector(`.tag[data-p="${p}"]`);
        if (tag) {
          fitTip(tag);
          tag.classList.add('is-hot');
        }

        const line = linesEl.querySelector(`.line[data-p="${p}"]`);
        if (line) {
          line.classList.add('is-hot');
          if (scroll) {
            line.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
          }
        }
      }

      focusStage.addEventListener('pointerover', (e) => {
        const tag = e.target.closest('.tag');
        if (tag) {
          setHot(parseInt(tag.dataset.p, 10), false);
        }
      });

      focusStage.addEventListener('focusin', (e) => {
        const tag = e.target.closest('.tag');
        if (tag) {
          setHot(parseInt(tag.dataset.p, 10), false);
        }
      });

      focusStage.addEventListener('click', (e) => {
        const tag = e.target.closest('.tag');
        if (tag) {
          setHot(parseInt(tag.dataset.p, 10), true);
        }
      });

      // Slip rendering & Bag logic
      function renderSlip() {
        slipLookEl.textContent = `Look ${pad(active + 1)} — ${LOOKS[active].name}`;
        linesEl.innerHTML = '';

        let subtotal = 0;
        const items = LOOKS[active].items;

        items.forEach((item, k) => {
          subtotal += item.price;
          const p = k + 1;
          const state = cartState[active][k];

          const li = document.createElement('li');
          li.className = `line ${state.added ? 'is-added' : ''}`;
          li.dataset.p = p;

          li.innerHTML = `
            <span class="line__name">${item.name}</span>
            <span class="line__price">${money(item.price)}</span>
            <span class="line__kind cap">${item.kind}</span>
            <button type="button" class="line__add" aria-expanded="false" aria-label="${state.added ? 'In bag: ' : 'Add to bag: '}${item.name}"></button>
            <div class="pick">
              <div class="pick__sizes" role="group" aria-label="Size">
                ${item.sizes.map(s => `
                  <button type="button" class="size" data-s="${s}" aria-pressed="${s === state.size ? 'true' : 'false'}">${s}</button>
                `).join('')}
              </div>
              <button type="button" class="pick__ok">Add to bag</button>
            </div>
          `;
          linesEl.appendChild(li);
        });

        sumSubEl.textContent = money(subtotal);
        sumOffEl.textContent = subtotal ? '−' + money(subtotal * 0.1) : '—';
        sumTotalEl.textContent = subtotal ? money(subtotal * 0.9) : 'Price on request';
        msgEl.textContent = '';

        const allAdded = cartState[active].every(s => s.added);
        slipEl.classList.toggle('is-complete', allAdded);
      }

      function showToast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add('is-on');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toastEl.classList.remove('is-on');
        }, 2500);
      }

      // Enquiry list → short details form → the visitor's own email app opens with
      // the whole enquiry typed out (mailto:). They press Send there; nothing is
      // sent by this page and no server or email service is needed.
      const HIMALAY_MAIL = 'himalaythermoplast@gmail.com';
      const SITE = 'https://himalay-web.vercel.app';
      const RANGE_OF = {
        'Bathroom Set': 'bathroom-sets', 'PP Containers': 'pp-containers', 'PET Container': 'pet-containers',
        'Fridge Bottle': 'fridge-bottles', 'Himalay Patla': 'patla', 'Storage Rack': 'racks',
        'Household Jug': 'household-jugs', 'Commercial Jug': 'commercial-jugs', 'Water Dispenser': 'dispensers'
      };
      const sendEl = document.getElementById('send');
      const sendForm = document.getElementById('sendForm');
      const sendErr = document.getElementById('sendErr');
      const sendDone = document.getElementById('sendDone');
      const sendGmail = document.getElementById('sendGmail');

      const pickedItems = () => {
        const out = [];
        cartState.forEach((look, li) => look.forEach((st, k) => {
          if (st.added) out.push({ name: LOOKS[li].items[k].name, range: LOOKS[li].name, cat: RANGE_OF[LOOKS[li].name] });
        }));
        return out;
      };
      function updateSend() {
        if (!sendEl) return;
        sendEl.hidden = pickedItems().length === 0;
      }

      if (sendEl && sendForm) {
        sendEl.addEventListener('click', () => {
          const open = sendForm.hidden;
          sendForm.hidden = !open;
          sendEl.setAttribute('aria-expanded', String(open));
          slipEl.classList.toggle('is-sending', open);
          if (open) {
            stopAuto();
            sendForm.elements.name.focus({ preventScroll: true });
            sendForm.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
        });

        sendForm.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));

        sendForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const f = sendForm.elements;
          const val = (n) => f[n].value.trim();
          const digits = val('phone').replace(/\D/g, '');
          const bad = [];
          if (val('name').length < 2) bad.push(['name', 'your name']);
          if (val('city').length < 2) bad.push(['city', 'your city']);
          if (digits.length < 10 || digits.length > 13) bad.push(['phone', 'a 10-digit phone number']);
          ['name', 'city', 'phone'].forEach((n) => f[n].removeAttribute('aria-invalid'));
          bad.forEach(([n]) => f[n].setAttribute('aria-invalid', 'true'));
          if (bad.length) {
            sendErr.textContent = 'Please enter ' + bad.map((b) => b[1]).join(', ') + '.';
            f[bad[0][0]].focus();
            return;
          }
          sendErr.textContent = '';

          const items = pickedItems();
          const line = '------------------------------';
          const body = [
            'Hello Himalay Thermoplast,',
            '',
            'I would like the dealer price for ' + (items.length === 1 ? 'this product:' : 'these ' + items.length + ' products:'),
            '',
            ...items.flatMap((p, i) => [
              (i + 1) + '. ' + p.name + ' (' + p.range + ')',
              '   ' + SITE + '/products.html?c=' + p.cat,
            ]),
            '',
            line,
            'MY DETAILS',
            line,
            'Name:      ' + val('name'),
            'Business:  ' + (val('business') || '-'),
            'City:      ' + val('city'),
            'Phone:     ' + val('phone'),
            ...(val('message') ? ['', 'Message:', val('message')] : []),
            line,
            '',
            'Thank you.',
            '',
            '(Sent from the Himalay website, 3D showcase)'
          ].join('\n');
          const subject = 'Dealer enquiry: ' + val('name') + ', ' + val('city') + ' - ' +
            items.length + (items.length === 1 ? ' product' : ' products');
          const q = 'subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

          const gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + HIMALAY_MAIL +
            '&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
          const mailtoUrl = 'mailto:' + HIMALAY_MAIL + '?' + q;
          // Phones/tablets: mailto opens the Gmail (or Mail) app. Computers usually have
          // no email app set up, where mailto silently does nothing, so open Gmail in a
          // new tab instead and offer the email app as the alternative.
          const phone = matchMedia('(pointer: coarse)').matches;
          const doneText = document.getElementById('sendDoneText');
          const alt = document.getElementById('sendAlt');
          sendGmail.href = gmailUrl;
          alt.href = mailtoUrl;
          if (phone) {
            doneText.textContent = 'Your email app has opened with the enquiry ready.';
            sendGmail.textContent = 'Didn’t open? Use Gmail in the browser';
            alt.hidden = true;
            const a = document.createElement('a');
            a.href = mailtoUrl;
            a.target = '_top'; // the showcase runs inside the home page's iframe
            document.body.append(a);
            a.click();
            a.remove();
          } else {
            window.open(gmailUrl, '_blank', 'noopener');
            doneText.textContent = 'Gmail has opened in a new tab with the enquiry ready.';
            sendGmail.textContent = 'Didn’t open? Open Gmail';
            alt.hidden = false;
          }
          sendDone.hidden = false;
        });
      }

      function addToBag(ks) {
        if (!ks || ks.length === 0) return;
        ks.forEach(k => {
          cartState[active][k].added = true;
          const line = linesEl.children[k];
          if (line) {
            line.classList.add('is-added');
            line.classList.remove('is-picking');
            const addBtn = line.querySelector('.line__add');
            if (addBtn) {
              addBtn.setAttribute('aria-expanded', 'false');
              addBtn.setAttribute('aria-label', `In bag: ${LOOKS[active].items[k].name}`);
            }
          }
        });

        bagCount += ks.length;
        updateSend();
        document.querySelectorAll('[data-tally]').forEach(t => {
          t.textContent = bagCount;
          t.classList.remove('bump');
          void t.offsetWidth;
          t.classList.add('bump');
        });

        showToast(ks.length > 1 ? 'Products added to your enquiry list.' : 'Added to your enquiry list.');

        const allAdded = cartState[active].every(s => s.added);
        slipEl.classList.toggle('is-complete', allAdded);
      }

      linesEl.addEventListener('click', (e) => {
        stopAuto();
        const line = e.target.closest('.line');
        if (!line) return;
        const p = parseInt(line.dataset.p, 10);
        const k = p - 1;
        const item = LOOKS[active].items[k];
        const state = cartState[active][k];

        const addBtn = e.target.closest('.line__add');
        if (addBtn) {
          if (state.added) return;
          if (item.sizes.length === 1) {
            state.touched = true;
            addToBag([k]);
          } else {
            const isPicking = line.classList.toggle('is-picking');
            addBtn.setAttribute('aria-expanded', isPicking ? 'true' : 'false');
          }
          return;
        }

        const sizeBtn = e.target.closest('.size');
        if (sizeBtn) {
          const s = sizeBtn.dataset.s;
          state.size = s;
          state.touched = true;
          line.querySelectorAll('.size').forEach(btn => {
            btn.setAttribute('aria-pressed', btn.dataset.s === s ? 'true' : 'false');
          });
          return;
        }

        const okBtn = e.target.closest('.pick__ok');
        if (okBtn) {
          state.touched = true;
          addToBag([k]);
          return;
        }
      });

      linesEl.addEventListener('pointerover', (e) => {
        const line = e.target.closest('.line');
        if (line) {
          setHot(parseInt(line.dataset.p, 10), false);
        }
      });

      linesEl.addEventListener('pointerleave', () => {
        setHot(0, false);
      });

      ctaBtn.addEventListener('click', () => {
        stopAuto();
        const items = LOOKS[active].items;
        const allAdded = cartState[active].every(s => s.added);
        if (allAdded) return;

        const touched = [];
        const untouched = [];

        for (let k = 0; k < items.length; k++) {
          if (!cartState[active][k].added) {
            if (cartState[active][k].touched) {
              touched.push(k);
            } else {
              untouched.push(k);
            }
          }
        }

        if (touched.length > 0) {
          addToBag(touched);
        }

        if (untouched.length > 0) {
          if (mobile) {
            const firstLine = linesEl.children[untouched[0]];
            if (firstLine) {
              firstLine.classList.add('is-picking');
              firstLine.querySelector('.line__add')?.setAttribute('aria-expanded', 'true');
            }
          } else {
            untouched.forEach(k => {
              const line = linesEl.children[k];
              if (line) {
                line.classList.add('is-picking');
                line.querySelector('.line__add')?.setAttribute('aria-expanded', 'true');
              }
            });
          }
          msgEl.textContent = `Choose size for: ${untouched.map(k => items[k].name).join(', ')}`;
        } else {
          msgEl.textContent = '';
        }
      });

      if (bagBtn) {
        bagBtn.addEventListener('click', () => {
          if (!focusOpen) {
            openFocus();
          }
        });
      }

      // Drawer
      function setDrawer(open) {
        drawerOpen = open;
        deck.classList.toggle('is-drawer', open);
        drawerEl.setAttribute('aria-hidden', open ? 'false' : 'true');
        drawerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');

        if (open) {
          stopAuto();
          if (focusOpen) closeFocus();
          const activeItemBtn = drawerList.children[selectedProductIdx]?.querySelector('.drawer__item') || drawerList.children[0]?.querySelector('.drawer__item');
          activeItemBtn?.focus({ preventScroll: true });
        } else {
          if (document.activeElement && drawerEl.contains(document.activeElement)) {
            drawerBtn.focus({ preventScroll: true });
          }
        }
      }

      drawerBtn.addEventListener('click', () => {
        setDrawer(!drawerOpen);
      });

      drawerClose.addEventListener('click', () => {
        setDrawer(false);
      });

      drawerList.addEventListener('click', (e) => {
        const itemBtn = e.target.closest('.drawer__item');
        if (itemBtn) {
          const i = parseInt(itemBtn.dataset.i, 10);
          selectedProductIdx = i;
          jumpTo(i % LOOKS.length);
          drawerList.querySelectorAll('.drawer__item').forEach((b, idx) => {
            b.setAttribute('aria-current', idx === i ? 'true' : 'false');
          });
          const prod = PRODUCTS[i];
          if (prod) {
            showToast(`${prod.name} ${prod.count}`.trim());
          }
          setDrawer(false);
        }
      });

      // Boot sequence
      nowTotal.textContent = '09';
      measure();
      setActive(0, true);
      setAutoplay(autoplay);
      kick();
    })();
