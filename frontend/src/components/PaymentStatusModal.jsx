import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';

export const PaymentStatusModal = ({ paymentResult, onClose, onRetry, onTrackOrder }) => {
  if (!paymentResult) return null;

  const isSuccess = paymentResult.status === 'Successful' || paymentResult.status === 'Confirmed';
  const isPending = paymentResult.status === 'Pending';
  const isFailed = paymentResult.status === 'Failed';

  // Trigger celebration confetti on payment success
  useEffect(() => {
    if (isSuccess) {
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // Confetti optional
      }
    }
  }, [isSuccess]);

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="modal-backdrop">
      <div className="status-modal-card">
        {/* Status Icon */}
        <div className={`status-icon-wrapper ${isSuccess ? 'success' : isFailed ? 'failed' : 'pending'}`}>
          {isSuccess && <i className="fa-solid fa-check"></i>}
          {isFailed && <i className="fa-solid fa-xmark"></i>}
          {isPending && <i className="fa-solid fa-hourglass-half"></i>}
        </div>

        {/* Heading & Subtitle */}
        {isSuccess && (
          <>
            <h2 style={{ fontSize: '2.2rem', color: 'var(--lead)' }}>Order Confirmed!</h2>
            <p style={{ marginTop: '0.5rem', color: '#616161' }}>
              Your order is placed successfully! You can track its live delivery status below.
            </p>
          </>
        )}

        {isFailed && (
          <>
            <h2 style={{ fontSize: '2.2rem', color: 'var(--danger)' }}>Payment Failed</h2>
            <p style={{ marginTop: '0.5rem', color: '#616161' }}>
              {paymentResult.reason || 'We could not complete your payment transaction. Please verify your details or try another payment method.'}
            </p>
          </>
        )}

        {isPending && (
          <>
            <h2 style={{ fontSize: '2.2rem', color: 'var(--lead)' }}>Payment Processing</h2>
            <p style={{ marginTop: '0.5rem', color: '#616161' }}>
              Awaiting confirmation from your bank/UPI provider. Please do not refresh.
            </p>
          </>
        )}

        {/* Order Details Card (on success) */}
        {isSuccess && paymentResult.order && (
          <div className="order-receipt-card">
            <div className="receipt-row">
              <span>Order ID:</span>
              <strong>{paymentResult.order.id}</strong>
            </div>
            {paymentResult.transactionId && (
              <div className="receipt-row">
                <span>Transaction ID:</span>
                <span style={{ fontSize: '0.85rem', fontFamily: 'monospace' }}>{paymentResult.transactionId}</span>
              </div>
            )}
            <div className="receipt-row">
              <span>Payment Method:</span>
              <strong>{paymentResult.paymentMethod || paymentResult.order.payment?.method?.toUpperCase() || 'ONLINE'}</strong>
            </div>
            <div className="receipt-row">
              <span>Delivery To:</span>
              <span>{paymentResult.order.customer?.name} ({paymentResult.order.customer?.address})</span>
            </div>
            <div className="receipt-row" style={{ marginTop: '0.6rem', borderTop: '1px solid #ddd', paddingTop: '0.6rem' }}>
              <span>Total Paid:</span>
              <strong style={{ fontSize: '1.25rem', color: 'var(--lead)' }}>
                ${(paymentResult.order.pricing?.total || 0).toFixed(2)}
              </strong>
            </div>
            <div style={{ marginTop: '0.8rem', padding: '0.6rem', background: '#fff', borderRadius: '0.6rem', textAlign: 'center', color: '#2e7d32', fontWeight: 700, fontSize: '0.95rem' }}>
              <i className="fa-solid fa-motorcycle"></i> &nbsp; Estimated Arrival: ~30 mins
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1.8rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {isSuccess && (
            <>
              {onTrackOrder && paymentResult.order && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => onTrackOrder(paymentResult.order)}
                >
                  <i className="fa-solid fa-location-crosshairs"></i> &nbsp; Track Order Live
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handlePrintReceipt}
              >
                <i className="fa-solid fa-print"></i> &nbsp; Print
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Done
              </button>
            </>
          )}

          {isFailed && (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn"
                onClick={onRetry}
              >
                <i className="fa-solid fa-rotate-right"></i> &nbsp; Retry Payment
              </button>
            </>
          )}

          {isPending && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Check Later
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
