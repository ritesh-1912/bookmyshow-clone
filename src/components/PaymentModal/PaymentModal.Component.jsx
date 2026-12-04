import React from 'react';
import axios from 'axios';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import API_URL from '../config.js';

const RAZORPAY_KEY_ID = process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_U7uaq8RRZmpMd7';

const PaymentModal = ({isOpen, setIsOpen, price}) => {
  const closeModal = () => {
    setIsOpen(false);
  };

  /**
   * Launches Razorpay Checkout.
   * When REACT_APP_API_URL is configured, creates an order on the Render backend first
   * and verifies the payment signature after completion.
   */
  const launchRazorPay = async () => {
    let orderData = null;

    if (API_URL) {
      try {
        const response = await axios.post(
          `${API_URL}/api/payments/create-order`,
          { amount: price, currency: 'INR' },
          { timeout: 10000 }
        );
        orderData = response.data;
      } catch (error) {
        // Keep test checkout usable if the backend is waking up or secret is not set yet
        console.warn('Could not create server Razorpay order, falling back to client checkout:', error.message);
      }
    }

    const options = {
      key: orderData?.keyId || RAZORPAY_KEY_ID,
      amount: orderData?.amount || price * 100,
      currency: orderData?.currency || 'INR',
      order_id: orderData?.orderId,
      name: 'Book My Show Clone',
      description: 'Buy or Rent a movie and watch it directly on the app',
      handler: async (paymentResponse) => {
        // Verify the payment signature on the backend when an order_id was generated
        if (API_URL && orderData?.orderId) {
          try {
            const verifyRes = await axios.post(`${API_URL}/api/payments/verify`, paymentResponse);
            if (!verifyRes.data?.verified) {
              alert('Payment verification failed.');
              return;
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            alert('Payment could not be verified on the server.');
            return;
          }
        }

        setIsOpen(false);
        alert('Payment Successfull');
      },
      theme: { color: '#c4242d' },
    };

    const razorPay = window.Razorpay(options);
    razorPay.open();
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
                      type="button"
                      className="inline-flex justify-center rounded-md border border-transparent bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                      onClick={launchRazorPay}
                    >
                      Pay ₹{price}
                    </button>
                    <button
                      type="button"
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