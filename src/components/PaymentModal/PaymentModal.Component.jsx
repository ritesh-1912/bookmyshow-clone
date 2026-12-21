import React from 'react';
import axios from 'axios';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import API_URL from '../config.js';

let loading;
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        loading = null;
        reject(new Error('Checkout unavailable'));
      };
      document.head.appendChild(script);
    });
  }
  return loading;
}

const PaymentModal = ({isOpen, setIsOpen, price, movieId}) => {
  const [busy, setBusy] = React.useState(false);
  const closeModal = () => {
    if (!busy) setIsOpen(false);
  };

  const launchRazorPay = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await loadCheckout();
      const {data: order} = await axios.post(API_URL + '/api/payments/create-order',
        {movieId, action: price === 149 ? 'rent' : 'buy'}, {timeout: 60000});
      if (!order.orderId || !order.keyId?.startsWith('rzp_test_') ||
          order.amount !== price * 100 || order.currency !== 'INR') throw new Error('Invalid order');

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: 'Book My Show Clone',
        description: 'Buy or Rent a movie and watch it directly on the app',
        modal: {ondismiss: () => setBusy(false)},
        handler: async response => {
          try {
            if (response.razorpay_order_id !== order.orderId) throw new Error('Wrong order');
            const {data} = await axios.post(API_URL + '/api/payments/verify', response, {timeout: 30000});
            if (data.verified !== true || data.orderId !== order.orderId ||
                data.paymentId !== response.razorpay_payment_id) throw new Error('Unverified');
            setIsOpen(false);
            alert('Test payment successful');
          } catch {
            alert('Payment could not be confirmed. Check the order before retrying.');
          } finally {
            setBusy(false);
          }
        },
        theme: {color: '#c4242d'},
      });
      checkout.open();
    } catch {
      setBusy(false);
      alert('Test checkout is unavailable. Please try again later.');
    }
  };

  return (
    <>
    <Transition appear show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-10" onClose={closeModal}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/25 bg-opacity-25" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95">
                  
                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900"
                  >
                    Please make a payment
                  </Dialog.Title>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      Make the payment with the following steps:
                    </p>
                  </div>

                  <div className="mt-4 gap-3">
                    <button
                      type="button" disabled={busy}
                      className="inline-flex justify-center rounded-md border border-transparent bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                      onClick={launchRazorPay}
                    >
                      Pay ₹{price}
                    </button>
                    <button
                      type="button" disabled={busy}
                      className="ml-2 inline-flex justify-center rounded-md border border-transparent bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                      onClick={closeModal}
                    >
                      Cancel
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  );
};

export default PaymentModal;