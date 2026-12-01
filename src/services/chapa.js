const CHAPA_HOSTED_PAY_URL = 'https://api.chapa.co/v1/hosted/pay';
const CHAPA_VERIFY_URL = 'https://api.chapa.co/v1/transaction/verify';

let _publicKey = 'CHAPUBK_TEST-sTK9QNa1MBvsBipUXiTFg6rb1c7wRIJd';
let _secretKey = 'CHASECK_TEST-iWOLGti88iaY6ooTKzk9LeXt7c8uOuOD';

export const setChapaKeys = (publicKey, secretKey) => {
  _publicKey = publicKey;
  _secretKey = secretKey;
};

export const getChapaPublicKey = () => _publicKey;
export const getChapaSecretKey = () => _secretKey;

export const initializeChapaKeys = () => {
  const publicKey = localStorage.getItem('chapa_public_key') || '';
  const secretKey = localStorage.getItem('chapa_secret_key') || '';
  if (publicKey && secretKey) {
    setChapaKeys(publicKey, secretKey);
  }
};

export const getPublicKey = () => {
  if (!_publicKey) {
    initializeChapaKeys();
  }
  return _publicKey;
};

export const getSecretKey = () => {
  if (!_secretKey) {
    initializeChapaKeys();
  }
  return _secretKey;
};

export const generateChapaHtmlForm = ({
  amount,
  currency = 'ETB',
  email,
  firstName,
  lastName,
  txRef,
  title = 'ServiceBook Payment',
  description = 'Payment via ServiceBook',
  logo = '',
  returnUrl,
  meta = null,
}) => {
  const publicKey = getPublicKey();
  
  if (!publicKey) {
    throw new Error('Chapa public key not configured. Please contact administrator.');
  }

  const formFields = [
    { name: 'public_key', value: publicKey },
    { name: 'tx_ref', value: txRef },
    { name: 'amount', value: String(amount) },
    { name: 'currency', value: currency },
    { name: 'email', value: email },
    { name: 'first_name', value: firstName || 'Customer' },
    { name: 'last_name', value: lastName || '' },
    { name: 'title', value: title },
    { name: 'description', value: description },
  ];

  if (logo) {
    formFields.push({ name: 'logo', value: logo });
  }
  if (returnUrl) {
    formFields.push({ name: 'return_url', value: returnUrl });
  }
  // if (meta) {
  //   Object.entries(meta).forEach(([key, value]) => {
  //     formFields.push({ name: `meta[${key}]`, value: String(value) });
  //   });
  // }

   if (meta) {
    formFields.push({ name: 'meta', value: JSON.stringify(meta) });
  }

  const inputsHtml = formFields
    .map(field => `<input type="hidden" name="${field.name}" value="${field.value}" />`)
    .join('\n');

  return `
    <form id="chapa-payment-form" method="POST" action="${CHAPA_HOSTED_PAY_URL}">
      ${inputsHtml}
    </form>
    <script>
      document.getElementById('chapa-payment-form').submit();
    </script>
  `;
};

export const renderChapaPaymentForm = (containerId, paymentData) => {
  const container = document.getElementById(containerId);
  if (!container) {
    throw new Error(`Container with id "${containerId}" not found`);
  }
  container.innerHTML = generateChapaHtmlForm(paymentData);
};

export const openChapaPaymentInNewTab = (paymentData) => {
  const publicKey = getPublicKey();
  
  if (!publicKey) {
    throw new Error('Chapa public key not configured. Please contact administrator.');
  }

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = CHAPA_HOSTED_PAY_URL;
  form.target = '_blank';
  form.id = 'chapa-payment-form';

  const fields = [
    { name: 'public_key', value: publicKey },
    { name: 'tx_ref', value: paymentData.txRef },
    { name: 'amount', value: String(paymentData.amount) },
    { name: 'currency', value: paymentData.currency || 'ETB' },
    { name: 'email', value: paymentData.email },
    { name: 'first_name', value: paymentData.firstName || 'Customer' },
    { name: 'last_name', value: paymentData.lastName || '' },
    { name: 'title', value: paymentData.title || 'ServiceBook Payment' },
    { name: 'description', value: paymentData.description || 'Payment via ServiceBook' },
  ];

  if (paymentData.logo) {
    fields.push({ name: 'logo', value: paymentData.logo });
  }
  if (paymentData.returnUrl) {
    fields.push({ name: 'return_url', value: paymentData.returnUrl });
    fields.push({ name: 'callback_url', value: paymentData.returnUrl });
  }
  if (paymentData.meta) {
    Object.entries(paymentData.meta).forEach(([key, value]) => {
      if (key === 'invoices' && Array.isArray(value)) {
        value.forEach((invoiceItem) => {
          fields.push({ name: 'meta[key]', value: String(invoiceItem.key) });
          fields.push({ name: 'meta[value]', value: String(invoiceItem.value) });
        });
      } else {
        fields.push({ name: 'meta[key]', value: String(key) });
        fields.push({ name: 'meta[value]', value: String(value) });
      }
    });
  }

  fields.forEach(field => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = field.name;
    input.value = field.value;
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
  document.body.removeChild(form);
};

export const createAndSubmitChapaForm = openChapaPaymentInNewTab;

// export const generateTxRef = (prefix = 'TX') => {
//   const timestamp = Date.now();
//   const random = Math.random().toString(36).substring(2, 8).toUpperCase();
//   return `${prefix}-${timestamp}-${random}`;
// };

export const generateTxRef = (prefix = 'TX') => {
  const timestamp = Date.now(); // 13 chars
  const random = Math.random().toString(36).substring(2, 8).toUpperCase(); // 6 chars
  
  // Safe prefix length: 50 - 13 (timestamp) - 6 (random) - 2 (dashes) = 29 characters max
  const safePrefix = prefix.substring(0, 29); 
  
  return `${safePrefix}-${timestamp}-${random}`;
};

export const getPaymentStatusFromUrl = (searchParams) => {
  const status = searchParams.get('status');
  const success = searchParams.get('success');
  const txRef = searchParams.get('tx_ref') || searchParams.get('trxRef');
  const refId = searchParams.get('ref_id');
  
  return {
    status,
    success,
    txRef,
    refId,
    isSuccess: status === 'success' || success === 'true',
  };
};

export const isPaymentSuccessful = (data) => {
  return data?.status === 'success' || data?.data?.status === 'success';
};

export const verifyPayment = async (txRef) => {
  const secretKey = getSecretKey();
  
  if (!secretKey) {
    throw new Error('Chapa secret key not configured. Please contact administrator.');
  }

  try {
    const response = await fetch(`${CHAPA_VERIFY_URL}/${txRef}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${secretKey}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to verify payment');
    }

    return response.json();
  } catch (error) {
    console.error('Chapa verification error:', error);
    throw error;
  }
};

export const chapteraService = {
  getPublicKey,
  getSecretKey,
  getHostedPayUrl: () => CHAPA_HOSTED_PAY_URL,
  generateTxRef,
  verifyPayment,
  getPaymentStatusFromUrl,
  openChapaPaymentInNewTab,
  createAndSubmitChapaForm,
  generateChapaHtmlForm,
};

export default chapteraService;
