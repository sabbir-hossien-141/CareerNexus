import React, { useState } from 'react';
import {
  CreditCard,
  ShieldCheck,
  AlertTriangle,
  Clock,
  X,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Info,
  Lock,
} from 'lucide-react';
import { Course, PaymentInitiation } from '../services/courseService';

interface Props {
  course: Course;
  checkoutData: PaymentInitiation;
  isOpen: boolean;
  onClose: () => void;
  onSimulateOutcome: (outcome: 'SUCCESS' | 'FAILED' | 'PENDING' | 'CANCELLED') => void;
  isProcessing: boolean;
  lastResult?: {
    status: 'SUCCESS' | 'FAILED' | 'PENDING' | 'CANCELLED';
    message: string;
  } | null;
}

export const DemoPaymentModal: React.FC<Props> = ({
  course,
  checkoutData,
  isOpen,
  onClose,
  onSimulateOutcome,
  isProcessing,
  lastResult,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header Strip with Demo Notice */}
        <div className="bg-slate-900 text-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider">
                Simulated Sandbox Gateway
              </span>
            </div>
            <button
              onClick={onClose}
              disabled={isProcessing}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-3">
            <h3 className="text-xl font-black text-white">NexusPay Payment Sandbox</h3>
            <p className="text-xs text-slate-300 mt-1">
              Demonstrating secure checkout, transaction state machines, and enrollment synchronization without requiring real credit card credentials.
            </p>
          </div>
        </div>

        {/* Course Summary & Amount */}
        <div className="p-6 space-y-5">
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Course Enrollment</span>
              <h4 className="font-bold text-sm text-slate-900 line-clamp-1">{course.title}</h4>
              <p className="text-xs text-slate-500 mt-0.5">Instructor: {course.instructor}</p>
            </div>
            <div className="text-right pl-3 shrink-0">
              <span className="text-xs text-slate-400 block font-medium">Total Amount</span>
              <span className="text-2xl font-black text-blue-900">${course.price.toFixed(2)}</span>
            </div>
          </div>

          {/* Transaction Metadata */}
          <div className="space-y-1.5 text-xs text-slate-600 bg-blue-50/50 p-3 rounded-lg border border-blue-100">
            <div className="flex justify-between">
              <span className="text-slate-500">Transaction Reference:</span>
              <span className="font-mono font-bold text-blue-950">{checkoutData.transactionRef}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Gateway Protocol:</span>
              <span className="font-medium text-slate-800">NexusPay Demo Rail v1.4</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Security Guarantee:</span>
              <span className="font-medium text-emerald-700 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Zero Card Data Stored
              </span>
            </div>
          </div>

          {/* Outcome Status Message if returned */}
          {lastResult && (
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 ${
                lastResult.status === 'SUCCESS'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : lastResult.status === 'FAILED'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : lastResult.status === 'PENDING'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            >
              {lastResult.status === 'SUCCESS' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
              {lastResult.status === 'FAILED' && <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />}
              {lastResult.status === 'PENDING' && <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />}
              {lastResult.status === 'CANCELLED' && <AlertTriangle className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />}
              <div className="text-xs space-y-1">
                <div className="font-bold uppercase tracking-wider text-[11px]">
                  Payment Status: {lastResult.status}
                </div>
                <p className="leading-relaxed">{lastResult.message}</p>
              </div>
            </div>
          )}

          {/* Action Simulation Buttons */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Simulate Gateway Response
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Option 1: SUCCESS */}
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onSimulateOutcome('SUCCESS')}
                className="p-3 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-left transition-colors cursor-pointer group disabled:opacity-50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs flex items-center gap-1.5 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Simulate Success
                  </span>
                  <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-200/60 px-1.5 py-0.5 rounded">
                    200 OK
                  </span>
                </div>
                <p className="text-[11px] text-emerald-700 mt-1">
                  Settles payment and instantly activates course enrollment.
                </p>
              </button>

              {/* Option 2: FAILED */}
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onSimulateOutcome('FAILED')}
                className="p-3 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-900 text-left transition-colors cursor-pointer group disabled:opacity-50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs flex items-center gap-1.5 text-rose-800">
                    <XCircle className="w-4 h-4 text-rose-600" />
                    Simulate Decline
                  </span>
                  <span className="text-[10px] uppercase font-bold text-rose-700 bg-rose-200/60 px-1.5 py-0.5 rounded">
                    Declined
                  </span>
                </div>
                <p className="text-[11px] text-rose-700 mt-1">
                  Rejects payment. Keeps course locked per FR-12 rule.
                </p>
              </button>

              {/* Option 3: PENDING */}
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onSimulateOutcome('PENDING')}
                className="p-3 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-left transition-colors cursor-pointer group disabled:opacity-50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs flex items-center gap-1.5 text-amber-800">
                    <Clock className="w-4 h-4 text-amber-600" />
                    Simulate Pending
                  </span>
                  <span className="text-[10px] uppercase font-bold text-amber-700 bg-amber-200/60 px-1.5 py-0.5 rounded">
                    Pending
                  </span>
                </div>
                <p className="text-[11px] text-amber-700 mt-1">
                  Simulates delayed bank clearance. Access remains locked.
                </p>
              </button>

              {/* Option 4: CANCELLED */}
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onSimulateOutcome('CANCELLED')}
                className="p-3 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 text-left transition-colors cursor-pointer group disabled:opacity-50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs flex items-center gap-1.5 text-slate-800">
                    <AlertTriangle className="w-4 h-4 text-slate-600" />
                    Simulate Cancel
                  </span>
                  <span className="text-[10px] uppercase font-bold text-slate-600 bg-slate-300/60 px-1.5 py-0.5 rounded">
                    Aborted
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1">
                  User aborted checkout without charging.
                </p>
              </button>
            </div>
          </div>

          {/* Footer note */}
          <div className="text-[11px] text-slate-400 text-center flex items-center justify-center gap-1.5 pt-2 border-t border-slate-100">
            <Lock className="w-3.5 h-3.5" />
            <span>Educational Capstone Sandbox Protocol · CareerNexus SE 331</span>
          </div>
        </div>
      </div>
    </div>
  );
};
