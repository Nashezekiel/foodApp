import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Upload, CreditCard, Landmark, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { useCart } from "../hooks/useCart";
import { apiFetch } from "../lib/api";

type PaymentMethod = "paystack" | "bank_transfer" | null;

export default function CheckoutPayment() {
  const {
    cartItems,
    addressDetails,
    subtotal,
    deliveryFee,
    total,
    clearCart,
    deliveryError,
    orderingOpen,
  } = useCart();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofBase64, setProofBase64] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const idempotencyKey = useRef<string | null>(null);

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate("/menu");
    }
  }, [cartItems, navigate]);

  // Convert uploaded image file to base64 string
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMessage("File is too large. Max size is 5MB.");
        return;
      }
      setErrorMessage("");
      setProofFile(file);

      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        setProofBase64(reader.result as string);
      };
      reader.onerror = (error) => {
        console.error("Error reading file:", error);
      };
    }
  };

  const handleCompleteOrder = async () => {
    if (!paymentMethod || !isFormValid) return;
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const orderPayload = {
        customerName: addressDetails.customerName?.trim() || "Guest Customer",
        customerPhone: addressDetails.phone,
        items: cartItems,
        subtotal,
        deliveryFee,
        total,
        paymentMethod,
        deliveryAddress: addressDetails.address,
        deliveryLat: addressDetails.latitude,
        deliveryLng: addressDetails.longitude,
        landmark: addressDetails.landmark,
      };
      idempotencyKey.current ||= crypto.randomUUID();

      // 1. Create order
      const orderRes = await apiFetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey.current,
        },
        body: JSON.stringify(orderPayload),
      });

      if (!orderRes.ok) {
        const response = await orderRes.json().catch(() => ({}));
        throw new Error(response.error || "Failed to submit order. Please try again.");
      }

      const createdOrder = await orderRes.json();

      // 2. If Bank Transfer, upload proof
      if (paymentMethod === "bank_transfer" && proofBase64) {
        const uploadRes = await apiFetch(`/api/orders/${createdOrder.id}/upload-proof`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Order-Code": createdOrder.orderCode,
          },
          body: JSON.stringify({ proofData: proofBase64 }),
        });

        if (!uploadRes.ok) {
          throw new Error("Order was placed, but payment receipt upload failed. Please contact support.");
        }
      }

      // 3. Clear cart and redirect to confirmation page
      clearCart();
      window.localStorage.setItem(
        "latestOrder",
        JSON.stringify({
          id: createdOrder.id,
          orderCode: createdOrder.orderCode,
          status: createdOrder.status,
          paymentMethod,
          createdAt: createdOrder.createdAt,
        })
      );
      
      navigate(`/order-confirmation/${encodeURIComponent(createdOrder.orderCode)}`);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid =
    (paymentMethod === "paystack" || (paymentMethod === "bank_transfer" && proofBase64)) &&
    orderingOpen &&
    !deliveryError;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <Link to="/checkout/address" className="flex items-center gap-1 sm:gap-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Back to Address</span>
            </Link>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900">Select Payment</h1>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Progress Indicator */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-sm text-orange-600 uppercase tracking-wider">Step 3 of 3</span>
            <span className="text-xs sm:text-sm text-green-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Ready to complete
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2">
            <div className="bg-orange-500 h-1.5 sm:h-2 rounded-full w-full" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-8 shadow-sm mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">How would you like to pay?</h2>
          <p className="text-xs sm:text-sm text-gray-600 mb-6 sm:mb-8">
            Choose instant checkout or manual bank transfer.
          </p>

          {errorMessage && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800 font-semibold">
              {errorMessage}
            </div>
          )}
          {!orderingOpen && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-800">
              The restaurant is temporarily not accepting new orders.
            </div>
          )}
          {deliveryError && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
              {deliveryError}
            </div>
          )}

          {/* Payment options */}
          <div className="space-y-4">
            {/* Paystack Option */}
            <label className="cursor-pointer block">
              <div
                className={`border-2 rounded-xl p-4 sm:p-5 transition-all ${
                  paymentMethod === "paystack"
                    ? "border-orange-500 bg-orange-50/50"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <input
                    type="radio"
                    name="payment"
                    value="paystack"
                    checked={paymentMethod === "paystack"}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-4 h-4 text-orange-500 cursor-pointer mt-1"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="text-sm sm:text-base font-bold text-gray-950">Paystack Checkout (Instant)</h3>
                      <span className="text-[10px] font-semibold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                        Auto-Confirm
                      </span>
                    </div>
                    <p className="text-gray-600 text-xs">
                      Pay instantly with cards, bank app transfers, or USSD. Order confirms immediately.
                    </p>
                  </div>
                  <CreditCard className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                </div>
              </div>
            </label>

            {/* Bank Transfer Option */}
            <label className="cursor-pointer block">
              <div
                className={`border-2 rounded-xl p-4 sm:p-5 transition-all ${
                  paymentMethod === "bank_transfer"
                    ? "border-orange-500 bg-orange-50/50"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <input
                    type="radio"
                    name="payment"
                    value="bank_transfer"
                    checked={paymentMethod === "bank_transfer"}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-4 h-4 text-orange-500 cursor-pointer mt-1"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm sm:text-base font-bold text-gray-950">Manual Bank Transfer</h3>
                    </div>
                    <p className="text-gray-600 text-xs">
                      Transfer directly to our account and upload proof. Confirmed by admin within 5 minutes.
                    </p>

                    {paymentMethod === "bank_transfer" && (
                      <div className="mt-3 bg-white border border-gray-200 rounded-lg p-3 text-xs shadow-inner">
                        <p className="font-bold text-gray-900 mb-1.5 text-orange-600 uppercase tracking-wide">
                          Access Bank Details
                        </p>
                        <div className="space-y-1 text-gray-800">
                          <p><strong>Bank:</strong> Access Bank Plc</p>
                          <p><strong>Account Number:</strong> 1234567890</p>
                          <p><strong>Account Name:</strong> ZEPLYNK EATS</p>
                          <p className="italic text-gray-500 mt-1">
                            Please make transfer of ₦{total.toLocaleString()} and take a screenshot.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  <Landmark className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                </div>
              </div>
            </label>
          </div>

          {/* Bank Transfer Upload Section */}
          {paymentMethod === "bank_transfer" && (
            <div className="mt-6 p-4 sm:p-5 bg-orange-50/30 border border-orange-100 rounded-xl space-y-3">
              <h3 className="font-bold text-gray-900 text-sm sm:text-base">Upload Transfer Screenshot</h3>
              <p className="text-gray-600 text-xs">
                Upload your transaction receipt proof below so admin can match and confirm your order.
              </p>
              <div className="border-2 border-dashed border-orange-200 rounded-xl p-6 text-center hover:bg-orange-50/60 transition-colors bg-white relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="proof-upload"
                />
                <label htmlFor="proof-upload" className="cursor-pointer flex flex-col items-center justify-center">
                  <Upload className="w-8 h-8 text-orange-400 mb-2" />
                  <span className="font-semibold text-gray-900 text-xs sm:text-sm max-w-full truncate px-4">
                    {proofFile ? proofFile.name : "Click to select receipt image"}
                  </span>
                  {proofFile && (
                    <span className="text-xs text-green-600 mt-1 font-semibold">✓ Image selected successfully</span>
                  )}
                  <span className="text-[10px] text-gray-500 mt-1">Accepts PNG, JPG (max 5MB)</span>
                </label>
              </div>
            </div>
          )}

          {/* Order Summary Summary */}
          <div className="mt-6 sm:mt-8 border-t border-gray-200 pt-4 sm:pt-6">
            <h3 className="font-bold text-gray-950 mb-3 text-sm sm:text-base">Review Checkout Totals</h3>
            <div className="space-y-2 text-xs sm:text-sm bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-200">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({cartItems.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span>₦{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery Fee</span>
                <span>₦{deliveryFee.toLocaleString()}</span>
              </div>
              <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-sm sm:text-base">
                <span className="text-gray-900">Total Amount Due</span>
                <span className="text-orange-600">₦{total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 sm:gap-4">
          <Link to="/checkout/address" className="flex-1">
            <Button variant="outline" size="lg" className="w-full py-6 text-xs sm:text-sm font-semibold">
              Back to Address
            </Button>
          </Link>
          <Button
            onClick={handleCompleteOrder}
            disabled={!isFormValid || isSubmitting}
            className={`flex-1 font-bold py-6 text-xs sm:text-sm shadow-lg ${
              isFormValid && !isSubmitting
                ? "bg-orange-500 hover:bg-orange-600 text-white"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Submitting Order...
              </span>
            ) : (
              "Complete & Checkout"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
