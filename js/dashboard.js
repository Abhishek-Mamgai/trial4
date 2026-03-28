/* =============================================
   FoodConnect — Dashboard Role Switching
   Toggles between Donor, Volunteer, NGO panels
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  const donorDash = document.getElementById('donorDashboard');
  const volunteerDash = document.getElementById('volunteerDashboard');
  const ngoDash = document.getElementById('ngoDashboard');
  const userRoleBadge = document.getElementById('userRoleBadge');

  const dashboards = { donor: donorDash, volunteer: volunteerDash, ngo: ngoDash };
  
  // Logout logic
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('fc_loggedin');
      localStorage.removeItem('fc_user_type');
      localStorage.removeItem('fc_role');
      window.location.href = 'index.html';
    });
  }

  function initDashboard() {
    const role = localStorage.getItem('fc_user_type') || 'donor';
    
    // Set badge text
    if (userRoleBadge) {
      if (role === 'donor') {
        userRoleBadge.innerHTML = '🏪 Donor Portal';
        userRoleBadge.className = 'tag tag-emerald';
      } else if (role === 'volunteer') {
        userRoleBadge.innerHTML = '🛵 Volunteer Portal';
        userRoleBadge.className = 'tag tag-amber';
      } else if (role === 'ngo') {
        userRoleBadge.innerHTML = '🏛️ NGO Portal';
        userRoleBadge.className = 'tag tag-blue';
      }
    }

    // Hide all
    Object.values(dashboards).forEach(d => {
      if (d) {
        d.style.display = 'none';
        d.style.opacity = '0';
      }
    });

    // Show selected
    const target = dashboards[role];
    if (target) {
      target.style.display = 'block';

      if (role === 'ngo') {
        const inviteData = localStorage.getItem('fc_latest_donation');
        const inviteSection = document.getElementById('incomingInvitesSection');
        if (inviteData && inviteSection) {
          try {
            const data = JSON.parse(inviteData);
            document.getElementById('inviteFoodName').textContent = data.name;
            document.getElementById('inviteQuantity').textContent = data.quantity;
            inviteSection.style.display = 'block';
            
            const reviewBtn = document.getElementById('reviewInviteBtn');
            if (reviewBtn && !reviewBtn.dataset.bound) {
              reviewBtn.dataset.bound = 'true';
              reviewBtn.addEventListener('click', () => {
                 reviewBtn.textContent = 'Accepted ✓';
                 reviewBtn.style.background = 'var(--emerald-700)';
                 setTimeout(() => {
                    inviteSection.style.display = 'none';
                    localStorage.removeItem('fc_latest_donation');
                 }, 1500);
              });
            }
          } catch (e) {
            console.error(e);
          }
        }
      }

      if (role === 'donor') {
        const ngoReqData = localStorage.getItem('fc_latest_ngo_request');
        const donorReqContainer = document.getElementById('activeNgoRequestContainer');
        if (ngoReqData && donorReqContainer) {
          try {
            const data = JSON.parse(ngoReqData);
            document.getElementById('donorNgoReqType').textContent = data.type || 'Food items';
            document.getElementById('donorNgoReqQty').textContent = data.qty || 'Several';
            document.getElementById('donorNgoReqUrgency').textContent = data.urgency || 'Normal';
            
            donorReqContainer.style.display = 'block';
            
            const fulfillBtn = document.getElementById('fulfillNgoReqBtn');
            if (fulfillBtn && !fulfillBtn.dataset.bound) {
              fulfillBtn.dataset.bound = 'true';
              fulfillBtn.addEventListener('click', () => {
                 fulfillBtn.textContent = 'Accepted ✓';
                 fulfillBtn.style.background = 'var(--emerald-700)';
                 setTimeout(() => {
                    donorReqContainer.style.display = 'none';
                    localStorage.removeItem('fc_latest_ngo_request');
                 }, 1500);
              });
            }
          } catch (e) {
            console.error(e);
          }
        }
      }

      // Trigger entrance animation
      requestAnimationFrame(() => {
        target.style.transition = 'opacity 0.4s ease';
        target.style.opacity = '1';
      });

      // Re-observe animate-on-scroll children that might be skipped by IntersectionObserver
      const animEls = target.querySelectorAll('[data-animate]');
      animEls.forEach(el => {
        el.classList.remove('revealed');
        setTimeout(() => {
          el.classList.add('revealed');
        }, 50);
      });
    }
  }

  initDashboard();

  /* ---------- Food form submission (simulated) ---------- */
  const foodForm = document.getElementById('foodForm');
  if (foodForm) {
    foodForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = foodForm.querySelector('button[type="submit"]');
      const originalHTML = btn.innerHTML;
      btn.innerHTML = '✓ Listing Published!';
      btn.style.background = 'var(--emerald-700)';
      btn.disabled = true;

      const foodName = document.getElementById('foodName').value || 'Surplus Food';
      const quantity = document.getElementById('quantity').value || 'Various';

      setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.style.background = '';
        btn.disabled = false;
        foodForm.reset();
        // Save logic to local storage
        localStorage.setItem('fc_latest_donation', JSON.stringify({ name: foodName, quantity: quantity }));
        
        // Trigger NGO notification if in same context
        if(window.triggerNewInvite) {
          window.triggerNewInvite(foodName, quantity);
        }
      }, 2500);
    });
  }

  /* ---------- Request form submission (simulated) ---------- */
  const requestForm = document.getElementById('requestForm');
  if (requestForm) {
    requestForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = requestForm.querySelector('button[type="submit"]');
      const originalHTML = btn.innerHTML;
      btn.innerHTML = '✓ Request Submitted!';
      btn.style.background = 'var(--emerald-700)';
      btn.disabled = true;

      const reqType = document.getElementById('reqType') ? document.getElementById('reqType').value : 'Food';
      const reqQty = document.getElementById('reqQty') ? document.getElementById('reqQty').value : 'Many';
      const reqUrgency = document.getElementById('reqUrgency') ? document.getElementById('reqUrgency').value : 'Normal';

      setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.style.background = '';
        btn.disabled = false;
        
        localStorage.setItem('fc_latest_ngo_request', JSON.stringify({ type: reqType, qty: reqQty, urgency: reqUrgency }));

        requestForm.reset();
      }, 2500);
    });
  }

  /* ---------- Photo upload simulation ---------- */
  const photoUpload = document.getElementById('photoUpload');
  if (photoUpload) {
    photoUpload.addEventListener('click', () => {
      // Simulate a file upload
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (ev) => {
            photoUpload.classList.add('has-image');
            photoUpload.innerHTML = `<img src="${ev.target.result}" alt="Food preview">`;
          };
          reader.readAsDataURL(file);
        }
      });
      input.click();
    });
  }

  /* ---------- Pickup accept button (simulated) ---------- */
  document.querySelectorAll('.pickup-actions .btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const item = this.closest('.pickup-item');
      this.textContent = 'Accepted ✓';
      this.style.background = 'var(--emerald-700)';
      this.disabled = true;

      setTimeout(() => {
        item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        item.style.opacity = '0';
        item.style.transform = 'translateX(20px)';
        setTimeout(() => {
          item.style.height = item.offsetHeight + 'px';
          requestAnimationFrame(() => {
            item.style.height = '0';
            item.style.padding = '0';
            item.style.margin = '0';
            item.style.overflow = 'hidden';
          });
        }, 400);
      }, 1000);
    });
  });

  /* =============================================
     NGO Invite & Map Logic (New Feature)
     ============================================= */
  const incomingInvitesSection = document.getElementById('incomingInvitesSection');
  const reviewInviteBtn = document.getElementById('reviewInviteBtn');
  const mapModal = document.getElementById('mapModal');
  const closeMapModal = document.getElementById('closeMapModal');
  const declineInviteBtn = document.getElementById('declineInviteBtn');
  const acceptInviteBtn = document.getElementById('acceptInviteBtn');
  let mapInitialized = false;
  let volunteerMap;

  window.triggerNewInvite = function(foodName, quantity) {
    if(!incomingInvitesSection) return;
    
    document.getElementById('inviteFoodName').textContent = foodName;
    document.getElementById('inviteQuantity').textContent = quantity;
    document.getElementById('modalFoodName').textContent = foodName;
    document.getElementById('modalQuantity').textContent = quantity;

    incomingInvitesSection.style.display = 'block';
    
    // Re-trigger animation
    incomingInvitesSection.classList.remove('in-view');
    setTimeout(() => incomingInvitesSection.classList.add('in-view'), 50);
  };

  if(reviewInviteBtn && mapModal) {
    reviewInviteBtn.addEventListener('click', () => {
      mapModal.classList.add('active');
      initMap();
    });
  }

  function closeModal() {
    mapModal.classList.remove('active');
  }
  
  if(closeMapModal) closeMapModal.addEventListener('click', closeModal);
  if(declineInviteBtn) declineInviteBtn.addEventListener('click', () => {
    closeModal();
    if(incomingInvitesSection) incomingInvitesSection.style.display = 'none';
  });

  if(acceptInviteBtn) {
    acceptInviteBtn.addEventListener('click', () => {
      const originalHtml = acceptInviteBtn.innerHTML;
      acceptInviteBtn.innerHTML = 'Deploying Volunteer... 🛵';
      acceptInviteBtn.style.background = 'var(--emerald-700)';
      
      setTimeout(() => {
        acceptInviteBtn.innerHTML = '✓ Accepted! Partner Dispatched';
        setTimeout(() => {
          closeModal();
          acceptInviteBtn.innerHTML = originalHtml;
          acceptInviteBtn.style.background = '';
          
          if(incomingInvitesSection) {
             const inviteItem = document.getElementById('newDonationInvite');
             if(inviteItem) {
               inviteItem.innerHTML = `<div style="text-align:center; width:100%; padding: 20px;">
                 <div style="font-size:32px; margin-bottom:10px;">🎉</div>
                 <h4 class="text-gradient">Donation Accepted!</h4>
                 <p style="color:var(--color-text-muted); font-size:14px; margin-top:4px;">A volunteer is navigating to the donor.</p>
               </div>`;
               setTimeout(() => {
                 incomingInvitesSection.style.display = 'none';
               }, 3000);
             }
          }
        }, 1500);
      }, 1500);
    });
  }

  function initMap() {
    if(mapInitialized || !document.getElementById('volunteerMap')) return;
    
    // Simulate invalidating size to handle modal rendering bugs
    setTimeout(() => {
      if(volunteerMap) volunteerMap.invalidateSize();
    }, 200);

    const donorLocation = window.currentDonorLocation || [28.4595, 77.0266]; 
    const ngoLocation = [28.4700, 77.0400]; // Simulated NGO location
    
    volunteerMap = L.map('volunteerMap', {
      zoomControl: false,
      attributionControl: false
    }).setView(donorLocation, 14);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19
    }).addTo(volunteerMap);

    // Markers
    const donorIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div class="donor-marker">🏢</div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    });
    L.marker(donorLocation, {icon: donorIcon}).addTo(volunteerMap);

    const ngoIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div class="donor-marker" style="background:var(--emerald-600)">🏛️</div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    });
    L.marker(ngoLocation, {icon: ngoIcon}).addTo(volunteerMap);

    // DRAW ROUTE (Polyline)
    const routeLine = L.polyline([donorLocation, ngoLocation], {
      color: 'var(--emerald-500)',
      weight: 4,
      opacity: 0.6,
      dashArray: '10, 10',
      lineCap: 'round'
    }).addTo(volunteerMap);

    // Add Distance Overlay
    const distanceMeter = (volunteerMap.distance(donorLocation, ngoLocation) / 1000).toFixed(1);
    const infoOverlay = document.createElement('div');
    infoOverlay.className = 'route-info-overlay';
    infoOverlay.innerHTML = `📍 Distance: ${distanceMeter} km • <span class="text-emerald">Fast Route Active</span>`;
    document.getElementById('volunteerMap').appendChild(infoOverlay);

    const volunteers = [
      { pos: [28.4625, 77.0210], icon: '🛵', name: 'Rahul Sharma' },
      { pos: [28.4560, 77.0300], icon: '🚲', name: 'Sara Khan' },
      { pos: [28.4600, 77.0350], icon: '🚗', name: 'Amit Jain' }
    ];

    volunteers.forEach((vol, idx) => {
      const volIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div class="volunteer-marker" style="animation-delay: ${idx * 0.2}s; cursor: pointer;" title="Select ${vol.name}">${vol.icon}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });
      const marker = L.marker(vol.pos, {icon: volIcon}).addTo(volunteerMap);
      
      marker.on('click', () => {
        const acceptBtn = document.getElementById('acceptInviteBtn');
        if (acceptBtn) {
          acceptBtn.innerHTML = `Deploy ${vol.name} ${vol.icon}`;
          acceptBtn.style.transform = 'scale(1.05)';
          setTimeout(() => acceptBtn.style.transform = 'scale(1)', 200);
        }
      });
    });

    mapInitialized = true;
  }

  /* =============================================
     Address Picker Logic
     ============================================= */
  const pickerModal = document.getElementById('pickerModal');
  const openPickerBtn = document.getElementById('openPickerBtn');
  const closePickerModal = document.getElementById('closePickerModal');
  const confirmAddressBtn = document.getElementById('confirmAddressBtn');
  const selectedAddressText = document.getElementById('selectedAddressText');
  const pickupAddrInput = document.getElementById('pickupAddr');
  
  let pickerMap;
  let pickerMarker;

  if (openPickerBtn) {
    openPickerBtn.addEventListener('click', () => {
      pickerModal.classList.add('active');
      initPickerMap();
    });
  }

  if (closePickerModal) closePickerModal.addEventListener('click', () => pickerModal.classList.remove('active'));

  function initPickerMap() {
    if (pickerMap) {
      setTimeout(() => pickerMap.invalidateSize(), 200);
      return;
    }

    pickerMap = L.map('addressPickerMap', {
      zoomControl: true,
      attributionControl: false
    }).setView([28.4595, 77.0266], 13);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png').addTo(pickerMap);

    pickerMap.on('click', (e) => {
      const { lat, lng } = e.latlng;
      
      if (pickerMarker) {
        pickerMarker.setLatLng(e.latlng);
      } else {
        pickerMarker = L.marker(e.latlng).addTo(pickerMap);
      }

      window.currentDonorLocation = [lat, lng];
      selectedAddressText.textContent = `Selected: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      confirmAddressBtn.disabled = false;
    });
  }

  if (confirmAddressBtn) {
    confirmAddressBtn.addEventListener('click', () => {
      if (window.currentDonorLocation) {
        pickupAddrInput.value = `Location: ${window.currentDonorLocation[0].toFixed(4)}, ${window.currentDonorLocation[1].toFixed(4)}`;
        pickerModal.classList.remove('active');
      }
    });
  }

});
