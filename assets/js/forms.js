/**
 * CyberShield Form Validation & Encrypted Intake Handlers
 * Pure Vanilla JS validation for Consultation, Contact Us, Threat Briefings, and Early Access.
 */
(function () {
  'use strict';

  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim());
  }

  function setFieldState(input, valid, msg) {
    if (!input) return true;
    input.classList.toggle('is-valid', valid);
    input.classList.toggle('is-invalid', !valid);
    var feedback = input.parentElement ? input.parentElement.querySelector('.invalid-feedback') : null;
    if (feedback && msg) feedback.textContent = msg;
    return valid;
  }

  /* ------------------------------------------------------------------------
     1. Consultation Request Form (consultation.html)
     ------------------------------------------------------------------------ */
  function initConsultationForm() {
    var form = document.getElementById('consultationForm');
    if (!form) return;

    var params = new URLSearchParams(window.location.search);
    var preService = params.get('service');
    if (preService) {
      var matchBox = form.querySelector('input[name="services"][value="' + preService + '"]');
      if (matchBox) matchBox.checked = true;
    }
    var preSector = params.get('sector');
    var sectorSelect = document.getElementById('consultSector');
    if (preSector && sectorSelect) {
      Array.from(sectorSelect.options).forEach(function (opt) {
        if (opt.value === preSector) sectorSelect.value = preSector;
      });
    }

    // Set minimum date to today
    var dateInput = document.getElementById('consultDate');
    if (dateInput) {
      var todayStr = new Date().toISOString().split('T')[0];
      dateInput.setAttribute('min', todayStr);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;

      var orgName = document.getElementById('consultOrg');
      var fullName = document.getElementById('consultName');
      var email = document.getElementById('consultEmail');
      var sector = document.getElementById('consultSector');
      var size = document.getElementById('consultSize');
      var concerns = document.getElementById('consultConcerns');
      var date = document.getElementById('consultDate');
      var ndaCheck = document.getElementById('consultNda');

      valid = setFieldState(orgName, orgName.value.trim().length >= 2, 'Please enter your organization name.') && valid;
      valid = setFieldState(fullName, fullName.value.trim().length >= 2, 'Please provide your full name.') && valid;
      valid = setFieldState(email, isValidEmail(email.value), 'Please provide a valid corporate email address.') && valid;
      valid = setFieldState(sector, Boolean(sector.value), 'Please select an industry sector.') && valid;
      valid = setFieldState(size, Boolean(size.value), 'Please select organization size.') && valid;
      valid = setFieldState(concerns, concerns.value.trim().length >= 15, 'Please briefly describe your security scope or concerns (min 15 characters).') && valid;

      var dateOk = false;
      if (date && date.value) {
        var today = new Date().toISOString().split('T')[0];
        dateOk = date.value >= today;
      }
      valid = setFieldState(date, dateOk, 'Please select today or a future preferred consultation date.') && valid;

      var serviceBoxes = form.querySelectorAll('input[name="services"]:checked');
      var servicesErr = document.getElementById('consultServicesError');
      if (serviceBoxes.length === 0) {
        valid = false;
        if (servicesErr) servicesErr.classList.remove('d-none');
      } else if (servicesErr) {
        servicesErr.classList.add('d-none');
      }

      if (ndaCheck && !ndaCheck.checked) {
        valid = false;
        ndaCheck.classList.add('is-invalid');
      } else if (ndaCheck) {
        ndaCheck.classList.remove('is-invalid');
      }

      if (!valid) return;

      var selectedServices = Array.from(serviceBoxes).map(function (c) {
        return c.getAttribute('data-label') || c.value;
      }).join(', ');

      var refCode = 'CS-ASSESS-' + Math.floor(100000 + Math.random() * 900000);
      document.getElementById('consultRefCode').textContent = refCode;
      document.getElementById('consultSummaryOrg').textContent = orgName.value.trim();
      document.getElementById('consultSummaryServices').textContent = selectedServices;
      document.getElementById('consultSummaryDate').textContent = date.value;

      form.classList.add('d-none');
      document.getElementById('consultationSuccess').classList.remove('d-none');
      document.getElementById('consultationSuccess').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    var resetBtn = document.getElementById('consultResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        form.querySelectorAll('.is-valid, .is-invalid').forEach(function (el) {
          el.classList.remove('is-valid', 'is-invalid');
        });
        form.classList.remove('d-none');
        document.getElementById('consultationSuccess').classList.add('d-none');
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Contact Us Enquiry Form (contact.html)
     ------------------------------------------------------------------------ */
  function initContactForm() {
    var form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;

      var name = document.getElementById('contactName');
      var email = document.getElementById('contactEmail');
      var org = document.getElementById('contactOrg');
      var dept = document.getElementById('contactDept');
      var msg = document.getElementById('contactMessage');

      valid = setFieldState(name, name.value.trim().length >= 2, 'Please enter your name.') && valid;
      valid = setFieldState(email, isValidEmail(email.value), 'Please enter a valid work email address.') && valid;
      valid = setFieldState(org, org.value.trim().length >= 2, 'Please enter your company or entity.') && valid;
      valid = setFieldState(dept, Boolean(dept.value), 'Please choose a routing channel.') && valid;
      valid = setFieldState(msg, msg.value.trim().length >= 12, 'Please provide at least 12 characters describing your enquiry.') && valid;

      if (!valid) return;

      var ticketId = 'CS-MSG-' + Math.floor(10000 + Math.random() * 90000);
      document.getElementById('contactTicketId').textContent = ticketId;
      form.classList.add('d-none');
      document.getElementById('contactSuccess').classList.remove('d-none');
    });

    var resetBtn = document.getElementById('contactResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        form.querySelectorAll('.is-valid, .is-invalid').forEach(function (el) {
          el.classList.remove('is-valid', 'is-invalid');
        });
        form.classList.remove('d-none');
        document.getElementById('contactSuccess').classList.add('d-none');
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. Subscription & Early Notification Forms (Blog / Resources / Coming Soon)
     ------------------------------------------------------------------------ */
  function initMiniForms() {
    document.querySelectorAll('.cs-subscribe-form').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var emailInput = form.querySelector('input[type="email"]');
        var feedback = form.parentElement.querySelector('.cs-subscribe-success');
        if (!isValidEmail(emailInput.value)) {
          setFieldState(emailInput, false, 'Enter a valid email address.');
          return;
        }
        setFieldState(emailInput, true);
        if (feedback) {
          feedback.classList.remove('d-none');
        }
        form.reset();
        emailInput.classList.remove('is-valid');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initConsultationForm();
    initContactForm();
    initMiniForms();
  });
})();
