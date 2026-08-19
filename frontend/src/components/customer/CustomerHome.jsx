import React, { useState } from 'react';
import {
  ArrowRight,
  Smartphone,
  MapPin,
  UserPlus,
  FileText
} from 'lucide-react';

export default function CustomerHome({ onSelectService, onNavigateAssistant, onNavigateAccountOpening, onNavigateBranches }) {
  const quickChips = [
    'I need a bank statement',
    'I want to open an account',
    'I need to update my mobile number',
    'I need KYC assistance',
    'I want to deposit cash',
    'I need a loan enquiry'
  ];

  const handleChipClick = (chip) => {
    onNavigateAssistant(chip);
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="bg-white p-8 rounded-lg border border-gray-200 shadow-xs text-center space-y-6">
        <span className="inline-block px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1D4ED8] text-xs font-semibold">
          Customer Portal
        </span>

        <div className="max-w-2xl mx-auto space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
            How can we help you today?
          </h1>
          <p className="text-gray-600 text-sm">
            Tell us what you need and we will show you the fastest digital channel or help you prepare for a branch visit.
          </p>
        </div>

        {/* Quick Chips */}
        <div className="flex flex-wrap justify-center gap-2 max-w-3xl mx-auto pt-2">
          {quickChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleChipClick(chip)}
              className="px-3.5 py-2 bg-gray-50 hover:bg-gray-100 text-gray-800 rounded-md text-xs font-medium border border-gray-300 transition-colors shadow-xs"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Hero Card for Account Opening */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[#1D4ED8] text-xs font-semibold uppercase tracking-wider">
            <UserPlus className="w-4 h-4" />
            <span>New Customer Services</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900">Open a New Bank Account</h2>
          <p className="text-xs text-gray-600 max-w-xl leading-relaxed">
            Explore Savings, Current, or Student accounts, check document requirements, and prepare your visit in 2 minutes.
          </p>
        </div>

        <button
          onClick={onNavigateAccountOpening}
          className="py-2.5 px-4 bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-semibold text-xs rounded-md shadow-xs flex items-center gap-2 shrink-0 transition-colors"
        >
          <span>Explore Account Types</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Digital Self-Service */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-4 hover:border-gray-300 transition-colors">
          <div className="p-3 bg-emerald-50 text-emerald-700 rounded-md w-fit border border-emerald-100">
            <Smartphone className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-gray-900">Digital Self-Service</h3>
            <p className="text-xs text-gray-600 leading-relaxed">Generate bank statements, check balance, or update address online in 2-3 mins without visiting a branch.</p>
          </div>
          <button
            onClick={() => onNavigateAssistant('I need a bank statement')}
            className="text-xs text-[#1D4ED8] font-semibold flex items-center gap-1 hover:underline pt-2"
          >
            <span>Check Digital Eligibility</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Smart Branch Finder */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-4 hover:border-gray-300 transition-colors">
          <div className="p-3 bg-blue-50 text-[#1D4ED8] rounded-md w-fit border border-blue-100">
            <MapPin className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-gray-900">Branch Visit Locator</h3>
            <p className="text-xs text-gray-600 leading-relaxed">Find nearest branches with customer-friendly wait times and current service availability.</p>
          </div>
          <button
            onClick={onNavigateBranches}
            className="text-xs text-[#1D4ED8] font-semibold flex items-center gap-1 hover:underline pt-2"
          >
            <span>Find Nearest Branch</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Document Preparation */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-4 hover:border-gray-300 transition-colors">
          <div className="p-3 bg-purple-50 text-purple-700 rounded-md w-fit border border-purple-100">
            <FileText className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-gray-900">Visit Preparation</h3>
            <p className="text-xs text-gray-600 leading-relaxed">Know exactly what documents (Aadhaar, PAN, utility bills) to bring so your visit is smooth and fast.</p>
          </div>
          <button
            onClick={() => onNavigateAssistant('I need KYC assistance')}
            className="text-xs text-[#1D4ED8] font-semibold flex items-center gap-1 hover:underline pt-2"
          >
            <span>View Required Documents</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
