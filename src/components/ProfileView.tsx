import React from 'react';
import { Award, BookOpen, CalendarCheck, Coins, GraduationCap, TrendingUp } from 'lucide-react';
import { DEVELOPER_ROLL_NUMBER, PROJECT_NAME, PROJECT_TAGLINE } from '../config';
import { WalletSummary } from '../engine/skillSwapEngine';
import { Booking, Member, SkillOffer } from '../types';

interface ProfileViewProps {
  activeMember: Member;
  wallet: WalletSummary;
  learnerBookings: Booking[];
  mentorBookings: Booking[];
  myOffers: SkillOffer[];
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  activeMember,
  wallet,
  learnerBookings,
  mentorBookings,
  myOffers,
}) => {
  const activeCount = learnerBookings.filter((b) => b.status === 'Booked').length;
  const completedLearner = learnerBookings.filter((b) => b.status === 'Completed').length;
  const completedMentor = mentorBookings.filter((b) => b.status === 'Completed').length;

  return (
    <div className="space-y-6">
      {/* Profile Hero */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${activeMember.avatarColor} text-xl font-extrabold text-white shadow-lg`}
            >
              {activeMember.initials}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {activeMember.name}
                </h2>
                <span className="rounded-lg bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {activeMember.rollNumber}
                </span>
              </div>
              <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 mt-0.5">
                {activeMember.specialty}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-xl">
                {activeMember.bio}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-4 py-3 text-xs space-y-1 shrink-0">
            <div className="flex items-center gap-1.5 font-bold text-indigo-600 dark:text-indigo-300">
              <GraduationCap className="h-4 w-4" />
              Project: {PROJECT_NAME}
            </div>
            <div className="text-slate-700 dark:text-slate-200 font-medium">
              Developer Roll Number: <span className="font-mono font-bold">{DEVELOPER_ROLL_NUMBER}</span>
            </div>
            <div className="text-slate-500 dark:text-slate-400 italic">
              "{PROJECT_TAGLINE}"
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5">
          <div className="flex items-center justify-between text-indigo-500">
            <span className="text-xs font-semibold uppercase">Available Credits</span>
            <Coins className="h-5 w-5" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {wallet.balance}
          </p>
          <p className="text-xs text-slate-500 mt-1">+{wallet.totalEarned} earned / -{wallet.totalSpent} spent</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5">
          <div className="flex items-center justify-between text-sky-500">
            <span className="text-xs font-semibold uppercase">Active Bookings</span>
            <CalendarCheck className="h-5 w-5" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {activeCount} <span className="text-sm font-normal text-slate-400">/ 3 max</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">{completedLearner} completed as learner</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5">
          <div className="flex items-center justify-between text-emerald-500">
            <span className="text-xs font-semibold uppercase">Sessions Mentored</span>
            <Award className="h-5 w-5" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {completedMentor}
          </p>
          <p className="text-xs text-slate-500 mt-1">{mentorBookings.length} total mentor bookings</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5">
          <div className="flex items-center justify-between text-violet-500">
            <span className="text-xs font-semibold uppercase">Published Offers</span>
            <BookOpen className="h-5 w-5" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {myOffers.length}
          </p>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" /> Active on marketplace
          </p>
        </div>
      </div>
    </div>
  );
};
