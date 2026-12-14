import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchOrderDetails,
  clearOrderError,
  clearCurrentOrder,
} from "../redux/slices/orderSlice";
import { toast } from "react-toastify";
import Loader from "@/components/common/Loader";
import {
  ArrowLeft,
  CheckCircle2,
  Package,
  Truck,
  Home,
  XCircle,
  RotateCcw,
  ShoppingBag,
  Copy,
  Check,
} from "lucide-react";

const STEPS = [
  {
    key: "confirmed",
    label: "Confirmed",
    icon: CheckCircle2,
    desc: "Order placed",
  },
  { key: "packed", label: "Packed", icon: Package, desc: "Item packed" },
  { key: "shipped", label: "Shipped", icon: Truck, desc: "On the way" },
  { key: "delivered", label: "Delivered", icon: Home, desc: "Delivered" },
];

const statusToActiveIndex = {
  confirmed: 0,
  packed: 1,
  shipped: 2,
  delivered: 3,
};

const TrackMyOrderPage = () => {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentOrder, loading, error } = useSelector((state) => state.order);
  const { isLoggedIn } = useSelector((state) => state.userAuth);

  const [activeStep, setActiveStep] = useState(0);
  const [isCancelled, setIsCancelled] = useState(false);
  const [isRto, setIsRto] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    if (orderId) {
      dispatch(fetchOrderDetails(orderId));
    }
    return () => {
      dispatch(clearCurrentOrder());
    };
  }, [dispatch, orderId, isLoggedIn, navigate]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearOrderError());
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (currentOrder && currentOrder.status) {
      const status = currentOrder.status.toLowerCase();
      const cancelled = status === "cancelled";
      const rto = status === "rto";

      setIsCancelled(cancelled);
      setIsRto(rto);

      if (cancelled || rto) {
        setActiveStep(-1);
        return;
      }

      const idx = statusToActiveIndex[status];
      setActiveStep(idx !== undefined ? idx : 0);
    }
  }, [currentOrder]);

  const handleCopyTracking = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success("Tracking ID copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isLoggedIn) return null;
  if (loading) return <Loader data="Loading tracking details..." />;
  if (!currentOrder)
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center mb-3 text-amber-600">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-gray-800">Order Not Found</h3>
        <p className="text-xs text-gray-500 mt-1 mb-5">
          We couldn't find details for this order.
        </p>
        <button
          onClick={() => navigate("/orders")}
          className="px-4 py-2 bg-amber-600 text-white text-xs font-medium rounded-lg hover:bg-amber-700 transition cursor-pointer"
        >
          Back to Orders
        </button>
      </div>
    );

  const order = currentOrder;
  const items = order.items || [];
  const isTerminal = isCancelled || isRto;
  const trackingNumber = order.awb_code || order.tracking_number;
  const orderDate = order.timestamps?.created_at || order.created_at;

  return (
    <div className="min-h-screen bg-gray-50/50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Minimal Navigation & Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate("/orders")}
            className="flex items-center gap-2 text-amber-600 hover:underline underline-offset-4 decoration-1 decoration-amber-500  cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Orders
          </button>

          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide uppercase ${
              isCancelled
                ? "bg-red-50 text-red-600 border border-red-200"
                : isRto
                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
            }`}
          >
            {order.status}
          </span>
        </div>

        {/* Lightweight Main Card */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Top Info Bar */}
          <div className="p-5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3 bg-white">
            <div>
              <h2 className="text-xl font-bold text-gray-900 tracking-tight">
                Order #{order.order_number}
              </h2>
              {orderDate && (
                <p className="text-xs text-gray-400 mt-0.5">
                  Placed on{" "}
                  {new Date(orderDate).toLocaleDateString("en-IN", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              )}
            </div>

            {trackingNumber && (
              <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200/60">
                <span className="text-xs text-gray-400">Tracking ID:</span>
                <span className="text-xs font-semibold text-gray-800">
                  {trackingNumber}
                </span>
                <button
                  onClick={() => handleCopyTracking(trackingNumber)}
                  className="p-1 hover:bg-gray-200 rounded text-gray-500 transition cursor-pointer"
                  title="Copy Tracking ID"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}
          </div>

          <div className="p-5 sm:p-6 space-y-8">
            {/* TERMINAL STATUS (Cancelled / RTO) */}
            {isTerminal ? (
              <div className="p-6 rounded-xl bg-gray-50 border border-gray-200/80 text-center max-w-md mx-auto">
                <div className="w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 bg-white shadow-xs border border-gray-100">
                  {isCancelled ? (
                    <XCircle className="w-6 h-6 text-red-500" />
                  ) : (
                    <RotateCcw className="w-6 h-6 text-amber-500" />
                  )}
                </div>
                <h3 className="text-base font-bold text-gray-800">
                  {isCancelled ? "Order Cancelled" : "Returned To Origin (RTO)"}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {isCancelled
                    ? `This order was cancelled on ${order.timestamps?.cancelled_at ? new Date(order.timestamps.cancelled_at).toLocaleDateString("en-IN") : "N/A"}.`
                    : `This shipment was returned on ${order.timestamps?.returned_at ? new Date(order.timestamps.returned_at).toLocaleDateString("en-IN") : "N/A"}.`}
                </p>
              </div>
            ) : (
              /* TIMELINE TRACKER */
              <div className="py-2">
                {/* Horizontal Stepper (Desktop & Tablet) */}
                <div className="hidden sm:grid grid-cols-4 relative">
                  {/* Background Track Line (Strictly starts at 1st circle center & ends at last circle center) */}
                  <div className="absolute top-4 left-[12.5%] right-[12.5%] h-0.5 bg-gray-200 -z-0" />

                  {/* Active Progress Line */}
                  <div
                    className="absolute top-4 left-[12.5%] h-0.5 bg-amber-500 transition-all duration-300 -z-0"
                    style={{
                      width: `${(activeStep / (STEPS.length - 1)) * 75}%`,
                    }}
                  />

                  {STEPS.map((step, idx) => {
                    const isCompleted = activeStep >= idx;
                    const IconComponent = step.icon;

                    let timeStamp = null;
                    if (
                      step.key === "confirmed" &&
                      order.timestamps?.confirmed_at
                    )
                      timeStamp = order.timestamps.confirmed_at;
                    if (step.key === "packed" && order.timestamps?.packed_at)
                      timeStamp = order.timestamps.packed_at;
                    if (step.key === "shipped" && order.timestamps?.shipped_at)
                      timeStamp = order.timestamps.shipped_at;
                    if (
                      step.key === "delivered" &&
                      order.timestamps?.delivered_at
                    )
                      timeStamp = order.timestamps.delivered_at;

                    return (
                      <div
                        key={step.key}
                        className="flex flex-col items-center text-center relative z-10"
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                            isCompleted
                              ? "bg-amber-600 text-white shadow-xs"
                              : "bg-white border-2 border-gray-300 text-gray-400"
                          }`}
                        >
                          <IconComponent className="w-4 h-4" />
                        </div>

                        <p
                          className={`text-xs font-semibold mt-2.5 ${isCompleted ? "text-gray-900" : "text-gray-400"}`}
                        >
                          {step.label}
                        </p>

                        {timeStamp && (
                          <span className="text-[10px] text-gray-400 mt-0.5">
                            {new Date(timeStamp).toLocaleDateString("en-IN", {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Vertical Stepper (Mobile Screens) */}
                <div className="sm:hidden space-y-6 relative pl-2">
                  {/* Background Line */}
                  <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-gray-200 -z-0" />

                  {/* Active Line */}
                  <div
                    className="absolute left-[19px] top-4 w-0.5 bg-amber-500 transition-all duration-300 -z-0"
                    style={{
                      height: `${(activeStep / (STEPS.length - 1)) * 100}%`,
                    }}
                  />

                  {STEPS.map((step, idx) => {
                    const isCompleted = activeStep >= idx;
                    const IconComponent = step.icon;

                    let timeStamp = null;
                    if (
                      step.key === "confirmed" &&
                      order.timestamps?.confirmed_at
                    )
                      timeStamp = order.timestamps.confirmed_at;
                    if (step.key === "packed" && order.timestamps?.packed_at)
                      timeStamp = order.timestamps.packed_at;
                    if (step.key === "shipped" && order.timestamps?.shipped_at)
                      timeStamp = order.timestamps.shipped_at;
                    if (
                      step.key === "delivered" &&
                      order.timestamps?.delivered_at
                    )
                      timeStamp = order.timestamps.delivered_at;

                    return (
                      <div
                        key={step.key}
                        className="flex items-start gap-3.5 relative z-10"
                      >
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                            isCompleted
                              ? "bg-amber-600 text-white shadow-xs"
                              : "bg-white border-2 border-gray-300 text-gray-400"
                          }`}
                        >
                          <IconComponent className="w-3.5 h-3.5" />
                        </div>
                        <div className="pt-0.5">
                          <p
                            className={`text-xs font-semibold ${isCompleted ? "text-gray-900" : "text-gray-400"}`}
                          >
                            {step.label}
                          </p>
                          {timeStamp && (
                            <p className="text-[10px] text-gray-400">
                              {new Date(timeStamp).toLocaleDateString("en-IN", {
                                month: "short",
                                day: "numeric",
                              })}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PRODUCT LIST SECTION (Strictly Image & Name Only) */}
            <div className="pt-5 border-t border-gray-100 space-y-3">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                Items In This Shipment ({items.length})
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {items.length > 0 ? (
                  items.map((item, idx) => {
                    const image =
                      item.image || item.product?.images?.[0] || null;
                    const name = item.name || item.product?.name || "Product";

                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-100 bg-white hover:border-gray-200 transition"
                      >
                        {/* Image */}
                        <div className="w-11 h-11 rounded-md bg-gray-50 border border-gray-100 flex-shrink-0 overflow-hidden flex items-center justify-center">
                          {image ? (
                            <img
                              src={image}
                              alt={name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ShoppingBag className="w-5 h-5 text-gray-300" />
                          )}
                        </div>

                        {/* Name Only */}
                        <p className="text-xs font-medium text-gray-800 line-clamp-2 leading-relaxed">
                          {name}
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-gray-400">
                    No products available.
                  </p>
                )}
              </div>
            </div>

            {/* MINIMAL FOOTER SUMMARY */}
            <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between text-xs text-gray-500 gap-2">
              <div>
                Payment:{" "}
                <span className="font-semibold text-gray-700 uppercase">
                  {order.payment?.mode || order.payment?.method || "Online"}
                </span>
              </div>
              <div>
                Total:{" "}
                <span className="font-bold text-gray-900">
                  ₹
                  {parseFloat(
                    order.pricing?.total_amount || order.total || 0,
                  ).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackMyOrderPage;
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchOrderDetails,
  clearOrderError,
  clearCurrentOrder,
} from "../redux/slices/orderSlice";
import { toast } from "react-toastify";
import { api } from "../redux/baseApi";
import { openLoginModal } from "../redux/slices/uiSlice";
import Loader from "@/components/common/Loader";
import {
  ArrowLeft,
  CheckCircle2,
  Package,
  Truck,
  Home,
  XCircle,
  RotateCcw,
  RefreshCw,
  MapPin,
  ShoppingBag,
  Copy,
  Check,
} from "lucide-react";

const STEPS = [
  {
    key: "confirmed",
    label: "Confirmed",
    icon: CheckCircle2,
    desc: "Order placed",
  },
  { key: "packed", label: "Packed", icon: Package, desc: "Item packed" },
  { key: "shipped", label: "Shipped", icon: Truck, desc: "On the way" },
  { key: "delivered", label: "Delivered", icon: Home, desc: "Delivered" },
];

const statusToActiveIndex = {
  confirmed: 0,
  packed: 1,
  shipped: 2,
  delivered: 3,
};

const formatScanTimestamp = ({ date, time }) => {
  const day = String(date ?? "");
  const clock = String(time ?? "");
  const formattedDate = /^\d{8}$/.test(day)
    ? `${day.slice(0, 2)}/${day.slice(2, 4)}/${day.slice(4)}`
    : day;
  const formattedTime = /^\d{4}(\d{2})?$/.test(clock)
    ? `${clock.slice(0, 2)}:${clock.slice(2, 4)}`
    : clock;
  return [formattedDate, formattedTime && `${formattedTime} IST`].filter(Boolean).join(" · ");
};

const TrackMyOrderPage = () => {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentOrder, loading, error } = useSelector((state) => state.order);
  const { isLoggedIn } = useSelector((state) => state.userAuth);

  const [trackingResult, setTrackingResult] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) return;
    if (orderId) {
      dispatch(fetchOrderDetails(orderId));
    }
    return () => {
      dispatch(clearCurrentOrder());
    };
  }, [dispatch, orderId, isLoggedIn]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearOrderError());
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (!isLoggedIn || !orderId) return;

    const controller = new AbortController();

    async function loadTracking() {
      try {
        const { data } = await api.get(`/store/order/${orderId}/tracking`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!controller.signal.aborted) {
          setTrackingResult({ orderId, shipment: data.data });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setTrackingResult({
            orderId,
            shipment: error.response?.data?.data,
            failed: true,
          });
        }
      }
    }

    loadTracking();
    return () => controller.abort();
  }, [isLoggedIn, orderId, refreshCount]);

  const refreshTracking = () => {
    setTrackingResult(null);
    setRefreshCount((count) => count + 1);
  };

  const handleCopyTracking = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success("Tracking ID copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isLoggedIn) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-sm flex-col items-center justify-center px-5 text-center">
        <h1 className="text-xl font-semibold text-gray-900">Track your order</h1>
        <p className="mb-5 mt-2 text-sm text-gray-600">
          Sign in with the account you used to place this order to see its latest delivery updates.
        </p>
        <button
          type="button"
          onClick={() => dispatch(openLoginModal())}
          className="rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
        >
          Sign in to track
        </button>
      </div>
    );
  }
  if (loading) return <Loader data="Loading tracking details..." />;
  if (!currentOrder || String(currentOrder.order_id) !== orderId)
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center mb-3 text-amber-600">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-gray-800">Order Not Found</h3>
        <p className="text-xs text-gray-500 mt-1 mb-5">
          We couldn't find details for this order.
        </p>
        <button
          onClick={() => navigate("/orders")}
          className="px-4 py-2 bg-amber-600 text-white text-xs font-medium rounded-lg hover:bg-amber-700 transition cursor-pointer"
        >
          Back to Orders
        </button>
      </div>
    );

  const order = currentOrder;
  const items = order.items || [];
  const result = trackingResult?.orderId === orderId ? trackingResult : null;
  const shipment = result?.shipment;
  const tracking = shipment?.tracking;
  const events = Array.isArray(tracking?.events) ? tracking.events : [];
  const orderStatus = order.status?.toLowerCase();
  const shippingStatus = shipment?.shipping_status?.toLowerCase() || orderStatus;
  const isCancelled = orderStatus === "cancelled" || shippingStatus === "cancelled";
  const isRto = orderStatus === "rto" || shippingStatus === "rto";
  const isTerminal = isCancelled || isRto;
  const orderStep = statusToActiveIndex[shippingStatus] ?? statusToActiveIndex[orderStatus] ?? 0;
  const hasCarrierStatus = (pattern) => [tracking?.status, ...events.map((event) => event.status)]
    .some((status) => typeof status === "string" && pattern.test(status.trim()));
  const activeStep = hasCarrierStatus(/^delivered$/i)
    ? statusToActiveIndex.delivered
    : hasCarrierStatus(/^(picked up|in[ -]transit|out for delivery|shipped|delivery process in progress)$/i)
      ? Math.max(orderStep, statusToActiveIndex.shipped)
      : orderStep;
  const trackingNumber = shipment?.awb_code || order.awb_code || order.tracking_number;
  const statusLabel = isCancelled
    ? "Cancelled"
    : isRto
      ? "Returned to origin"
      : tracking?.status || shippingStatus || "Pending";
  const isDtdc = shipment?.courier_name?.toLowerCase() === "dtdc";
  const trackingNotice = result?.failed
    ? "Tracking updates are temporarily unavailable. Try refreshing."
    : trackingNumber
      ? `Waiting for ${isDtdc ? "DTDC " : ""}tracking updates.`
      : "Your tracking number will appear once it is assigned.";
  const orderDate = order.timestamps?.created_at || order.created_at;

  return (
    <div className="min-h-screen bg-gray-50/50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Minimal Navigation & Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate("/orders")}
            className="flex items-center gap-2 text-amber-600 hover:underline underline-offset-4 decoration-1 decoration-amber-500  cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Orders
          </button>

          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide uppercase ${
              isCancelled
                ? "bg-red-50 text-red-600 border border-red-200"
                : isRto
                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
            }`}
          >
            {statusLabel}
          </span>
        </div>

        {/* Lightweight Main Card */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Top Info Bar */}
          <div className="p-5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3 bg-white">
            <div>
              <h2 className="text-xl font-bold text-gray-900 tracking-tight">
                Order #{order.order_number}
              </h2>
              {orderDate && (
                <p className="text-xs text-gray-400 mt-0.5">
                  Placed on{" "}
                  {new Date(orderDate).toLocaleDateString("en-IN", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              )}
            </div>

            {trackingNumber && (
              <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200/60">
                <span className="text-xs text-gray-400">Tracking ID:</span>
                <span className="text-xs font-semibold text-gray-800">
                  {trackingNumber}
                </span>
                <button
                  onClick={() => handleCopyTracking(trackingNumber)}
                  className="p-1 hover:bg-gray-200 rounded text-gray-500 transition cursor-pointer"
                  title="Copy Tracking ID"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}
          </div>

          <div className="p-5 sm:p-6 space-y-8">
            {/* TERMINAL STATUS (Cancelled / RTO) */}
            {isTerminal ? (
              <div className="p-6 rounded-xl bg-gray-50 border border-gray-200/80 text-center max-w-md mx-auto">
                <div className="w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 bg-white shadow-xs border border-gray-100">
                  {isCancelled ? (
                    <XCircle className="w-6 h-6 text-red-500" />
                  ) : (
                    <RotateCcw className="w-6 h-6 text-amber-500" />
                  )}
                </div>
                <h3 className="text-base font-bold text-gray-800">
                  {isCancelled ? "Order Cancelled" : "Returned To Origin (RTO)"}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {isCancelled
                    ? `This order was cancelled on ${order.timestamps?.cancelled_at ? new Date(order.timestamps.cancelled_at).toLocaleDateString("en-IN") : "N/A"}.`
                    : `This shipment was returned on ${order.timestamps?.returned_at ? new Date(order.timestamps.returned_at).toLocaleDateString("en-IN") : "N/A"}.`}
                </p>
              </div>
            ) : (
              /* TIMELINE TRACKER */
              <div className="py-2">
                {/* Horizontal Stepper (Desktop & Tablet) */}
                <div className="hidden sm:grid grid-cols-4 relative">
                  {/* Background Track Line (Strictly starts at 1st circle center & ends at last circle center) */}
                  <div className="absolute top-4 left-[12.5%] right-[12.5%] h-0.5 bg-gray-200 -z-0" />

                  {/* Active Progress Line */}
                  <div
                    className="absolute top-4 left-[12.5%] h-0.5 bg-amber-500 transition-all duration-300 -z-0"
                    style={{
                      width: `${(activeStep / (STEPS.length - 1)) * 75}%`,
                    }}
                  />

                  {STEPS.map((step, idx) => {
                    const isCompleted = activeStep >= idx;
                    const IconComponent = step.icon;

                    let timeStamp = null;
                    if (
                      step.key === "confirmed" &&
                      order.timestamps?.confirmed_at
                    )
                      timeStamp = order.timestamps.confirmed_at;
                    if (step.key === "packed" && order.timestamps?.packed_at)
                      timeStamp = order.timestamps.packed_at;
                    if (step.key === "shipped" && order.timestamps?.shipped_at)
                      timeStamp = order.timestamps.shipped_at;
                    if (
                      step.key === "delivered" &&
                      order.timestamps?.delivered_at
                    )
                      timeStamp = order.timestamps.delivered_at;

                    return (
                      <div
                        key={step.key}
                        className="flex flex-col items-center text-center relative z-10"
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                            isCompleted
                              ? "bg-amber-600 text-white shadow-xs"
                              : "bg-white border-2 border-gray-300 text-gray-400"
                          }`}
                        >
                          <IconComponent className="w-4 h-4" />
                        </div>

                        <p
                          className={`text-xs font-semibold mt-2.5 ${isCompleted ? "text-gray-900" : "text-gray-400"}`}
                        >
                          {step.label}
                        </p>

                        {timeStamp && (
                          <span className="text-[10px] text-gray-400 mt-0.5">
                            {new Date(timeStamp).toLocaleDateString("en-IN", {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Vertical Stepper (Mobile Screens) */}
                <div className="sm:hidden space-y-6 relative pl-2">
                  {/* Background Line */}
                  <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-gray-200 -z-0" />

                  {/* Active Line */}
                  <div
                    className="absolute left-[19px] top-4 w-0.5 bg-amber-500 transition-all duration-300 -z-0"
                    style={{
                      height: `${(activeStep / (STEPS.length - 1)) * 100}%`,
                    }}
                  />

                  {STEPS.map((step, idx) => {
                    const isCompleted = activeStep >= idx;
                    const IconComponent = step.icon;

                    let timeStamp = null;
                    if (
                      step.key === "confirmed" &&
                      order.timestamps?.confirmed_at
                    )
                      timeStamp = order.timestamps.confirmed_at;
                    if (step.key === "packed" && order.timestamps?.packed_at)
                      timeStamp = order.timestamps.packed_at;
                    if (step.key === "shipped" && order.timestamps?.shipped_at)
                      timeStamp = order.timestamps.shipped_at;
                    if (
                      step.key === "delivered" &&
                      order.timestamps?.delivered_at
                    )
                      timeStamp = order.timestamps.delivered_at;

                    return (
                      <div
                        key={step.key}
                        className="flex items-start gap-3.5 relative z-10"
                      >
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                            isCompleted
                              ? "bg-amber-600 text-white shadow-xs"
                              : "bg-white border-2 border-gray-300 text-gray-400"
                          }`}
                        >
                          <IconComponent className="w-3.5 h-3.5" />
                        </div>
                        <div className="pt-0.5">
                          <p
                            className={`text-xs font-semibold ${isCompleted ? "text-gray-900" : "text-gray-400"}`}
                          >
                            {step.label}
                          </p>
                          {timeStamp && (
                            <p className="text-[10px] text-gray-400">
                              {new Date(timeStamp).toLocaleDateString("en-IN", {
                                month: "short",
                                day: "numeric",
                              })}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {(!isTerminal || events.length > 0) && (
              <section aria-labelledby="shipment-updates" className="space-y-4 border-t border-gray-100 pt-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 id="shipment-updates" className="text-sm font-semibold text-gray-900">
                    {isDtdc ? "DTDC Tracking Updates" : "Shipment Updates"}
                  </h3>
                  {!isTerminal && (
                    <button
                      type="button"
                      onClick={refreshTracking}
                      disabled={!result}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-amber-700 hover:bg-amber-50 disabled:cursor-default disabled:text-gray-400"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Refresh
                    </button>
                  )}
                </div>
                {events.length > 0 ? (
                  <ol className="ml-2 space-y-4 border-l border-gray-200 pl-5">
                    {events.map((event, index) => {
                      const timestamp = formatScanTimestamp(event);

                      return (
                        <li key={`${event.date}-${event.time}-${index}`} className="relative">
                          <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
                          <p className="text-sm font-medium text-gray-900">{event.status}</p>
                          {(timestamp || event.location) && (
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
                              {timestamp && <span>{timestamp}</span>}
                              {event.location && (
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                                  {event.location}
                                </span>
                              )}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p role="status" className="text-sm text-gray-600">
                    {!result ? "Loading tracking updates…" : trackingNotice}
                  </p>
                )}
              </section>
            )}

            {/* PRODUCT LIST SECTION (Strictly Image & Name Only) */}
            <div className="pt-5 border-t border-gray-100 space-y-3">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                Items In This Shipment ({items.length})
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {items.length > 0 ? (
                  items.map((item, idx) => {
                    const image =
                      item.image || item.product?.images?.[0] || null;
                    const name = item.name || item.product?.name || "Product";

                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-100 bg-white hover:border-gray-200 transition"
                      >
                        {/* Image */}
                        <div className="w-11 h-11 rounded-md bg-gray-50 border border-gray-100 flex-shrink-0 overflow-hidden flex items-center justify-center">
                          {image ? (
                            <img
                              src={image}
                              alt={name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ShoppingBag className="w-5 h-5 text-gray-300" />
                          )}
                        </div>

                        {/* Name Only */}
                        <p className="text-xs font-medium text-gray-800 line-clamp-2 leading-relaxed">
                          {name}
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-gray-400">
                    No products available.
                  </p>
                )}
              </div>
            </div>

            {/* MINIMAL FOOTER SUMMARY */}
            <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between text-xs text-gray-500 gap-2">
              <div>
                Payment:{" "}
                <span className="font-semibold text-gray-700 uppercase">
                  {order.payment?.mode || order.payment?.method || "Online"}
                </span>
              </div>
              <div>
                Total:{" "}
                <span className="font-bold text-gray-900">
                  ₹
                  {parseFloat(
                    order.pricing?.total_amount || order.total || 0,
                  ).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackMyOrderPage;
