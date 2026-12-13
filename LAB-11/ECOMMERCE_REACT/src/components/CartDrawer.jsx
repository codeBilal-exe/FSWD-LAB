import { formatCurrency } from "../utils/format.js";

export default function CartDrawer({
  cart,
  onClose,
  onChangeQuantity,
  onRemove,
  onProceed,
}) {
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className="drawer-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        className="cart-drawer"
        aria-label="Shopping bag"
        aria-modal="true"
        role="dialog"
      >
        <div className="drawer-heading">
          <div>
            <p className="eyebrow">YOUR SELECTION</p>
            <h2>
              Your bag <span>({count})</span>
            </h2>
          </div>
          <button
            className="close-button"
            onClick={onClose}
            aria-label="Close bag"
          >
            &times;
          </button>
        </div>
        {cart.length === 0 ? (
          <div className="empty-cart">
            <span aria-hidden="true">&#10035;</span>
            <h3>Your bag is taking a little break.</h3>
            <p>Find something considered for everyday life.</p>
            <button className="dark-button" onClick={onClose}>
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            <div className="cart-lines">
              {cart.map((item) => (
                <div className="cart-line" key={item.id}>
                  <img src={item.image} alt="" />
                  <div className="line-details">
                    <h3>{item.name}</h3>
                    <p>{formatCurrency(item.price)}</p>
                    <div className="quantity-control">
                      <button
                        onClick={() => onChangeQuantity(item.id, -1)}
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        &minus;
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        onClick={() => onChangeQuantity(item.id, 1)}
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="line-end">
                    <strong>
                      {formatCurrency(item.price * item.quantity)}
                    </strong>
                    <button
                      className="remove-button"
                      onClick={() => onRemove(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="cart-summary">
              <p>
                <span>Subtotal</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </p>
              <small>
                {subtotal >= 75
                  ? "Your order ships free."
                  : `You are ${formatCurrency(75 - subtotal)} away from free shipping.`}
              </small>
              <button className="checkout-button" onClick={onProceed}>
                Continue to checkout <span>&rarr;</span>
              </button>
              <button className="continue-link" onClick={onClose}>
                Continue shopping
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
