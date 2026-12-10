"use client";

import { useState } from "react";
import Image from "next/image";

const team = [
  {
    name: "Jarish M",
    role: "Founder",
    photo: "/images/team/jarish.webp",
    bio: [
      "Jarish founded Decograph Interiors with a clear vision: to deliver interior solutions built on trust, transparency and lasting client relationships.",
      "With more than 16 years of experience in sales, client relations and financial management across India, Saudi Arabia and the UAE, he brings strong commercial insight to every project. His years in the UAE furniture and fit-out industry gave him a deep understanding of client expectations, from the first enquiry through to proposal, delivery and after-sales support.",
      "Under his leadership, Decograph is known for clear communication, transparent pricing and disciplined project management, giving every client confidence from start to finish.",
    ],
  },
  {
    name: "Safwan Sadique",
    role: "Managing Director",
    photo: "/images/team/safwan.webp",
    bio: [
      "With over 15 years of experience in the GCC construction and interiors industry, he brings extensive expertise in interior fit-out, bespoke joinery, and turnkey interior solutions.",
      "Born and raised in the UAE, he has developed a strong understanding of the local market, progressing through key roles in Business Development, Sales, and Project Leadership before establishing his own company as Managing Director.",
      "His professional experience spans hospitality, retail, healthcare, residential, commercial, restaurants, and corporate offices, with involvement in notable projects such as Dubai Courts, Real Madrid Park, and Radisson Blu Hotels.",
      "Combining strong commercial acumen with extensive project and operational experience, his focus is on building lasting client relationships, developing strategic partnerships, and delivering high-quality interior solutions that create long-term value.",
    ],
  },
  {
    name: "Mohamed Shidin",
    role: "Project Director",
    photo: "/images/team/shidin.webp",
    bio: [
      "Shidin leads commercial and project delivery at Decograph Interiors. With over 15 years of experience, he has delivered retail, residential, event and exhibition projects across the GCC, Africa and Asia, for clients including Samsung, Vacheron Constantin, Louis Vuitton, Thelios, Stellantis and UAE government entities. He was previously with Samsung Group – One RX.",
      "He believes the best projects are the simplest ones: a clear scope, an honest number and a date that holds.",
    ],
  },
  {
    name: "Aghil Insaf",
    role: "Design Director",
    photo: "/images/team/aghil.webp",
    bio: [
      "With 11 years of experience in the design industry across Qatar, the UAE, and India, he brings a strong blend of creative vision, technical expertise, and leadership to every project. Specializing in residential and commercial interiors, retail spaces, exhibitions, and event environments, he leads design concepts from initial vision through to final execution.",
      "As Design Director, he focuses on driving creative excellence, leading design teams, managing projects, and developing innovative solutions that balance aesthetics, functionality, and practicality. Proficient in 3DS Max, AutoCAD, Adobe Illustrator, and Photoshop, he is passionate about transforming ideas into distinctive spaces and impactful design experiences.",
    ],
  },
  {
    name: "Ranjul Keloth",
    role: "Site Manager",
    photo: "/images/team/ranjul.webp",
    bio: [
      "With over 9 years of progressive experience in site management, construction, and interior fit-out projects, he brings strong expertise in project planning, site execution, and team leadership. Having progressed through roles including Assistant Engineer, Site Engineer, Civil Draughtsman, and Interior Fit-Out Engineer, he has developed extensive knowledge of construction processes, technical coordination, contractor management, and resource planning.",
      "He focuses on ensuring smooth project execution, maintaining high standards of quality and safety, meeting project deadlines, and delivering successful results through effective leadership and coordination.",
    ],
  },
  {
    name: "Mohammed Ajmal",
    role: "Lead Interior Designer",
    photo: "/images/team/ajmal.webp",
    bio: [
      "Ajmal trained as an engineer and fell for interiors. That combination shapes how he works: he sees every space the way a client will feel it, and the way a craftsman will build it.",
      "With 8+ years of experience across the UAE and India, he has learned to listen first and design second, because no two clients picture “home” or “workplace” the same way.",
      "At Decograph Interiors, Ajmal leads design from the first sketch to the last joinery detail, across luxury villas, corporate offices, F&B, retail and exhibition spaces.",
      "For him, a design isn’t finished when it looks right on screen. It’s finished when it can be built without a single question.",
    ],
  },
  {
    name: "Nawab Shah",
    role: "Site Engineer",
    photo: "/images/team/nawab.webp",
    bio: [
      "With 13 years of professional experience, including extensive experience in the UAE, he brings strong expertise in interior fit-out, loose furniture, and soft furnishing projects. He is skilled in site supervision, project execution, technical coordination, and quality management, overseeing installations and coordinating with contractors, suppliers, and design teams to deliver projects in accordance with approved drawings, specifications, and timelines.",
      "He focuses on maintaining high standards of workmanship, resolving on-site challenges, and delivering quality projects efficiently while ensuring client satisfaction.",
    ],
  },
  {
    name: "Vijith Vijayan",
    role: "Site Supervisor",
    photo: "/images/team/vijith.webp",
    bio: [
      "With 5 years of experience in the UAE interior fit-out industry, he brings practical expertise in fit-out works, site supervision, and project execution. He oversees daily site activities, coordinates with contractors and technical teams, monitors work progress, and ensures all fit-out activities comply with approved drawings, quality standards, and safety requirements.",
      "He is committed to maintaining high workmanship standards, resolving on-site challenges, and ensuring projects are completed efficiently and within scheduled timelines.",
    ],
  },
];

const EASE = "duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

export default function TeamSection() {
  const [active, setActive] = useState(0);

  return (
    <section id="team" className="section-y px-6 lg:px-24 max-w-[1440px] mx-auto">
      {/* Section Header */}
      <div className="mb-14">
        <h2 className="about-heading text-decograph-red mb-4">Our Team</h2>
        <p className="type-body text-gray-600 max-w-xl">
          Skilled designers, architects and craftsmen who bring spaces to life.
        </p>
      </div>

      {/* Below xl: plain cards */}
      <ul className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-8 xl:hidden">
        {team.map((member) => (
          <li key={member.name}>
            <div className="relative aspect-[4/5] overflow-hidden bg-gray-100 mb-3">
              <Image
                src={member.photo}
                alt={member.name}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover object-top"
              />
            </div>
            <h3 className="font-medium text-gray-900">{member.name}</h3>
            <p className="text-sm text-gray-600">{member.role}</p>
          </li>
        ))}
      </ul>

      {/* From xl up: one row with the selected member expanded */}
      <ul className="hidden xl:flex xl:flex-row xl:items-end xl:gap-4">
        {team.map((member, idx) => {
          const on = idx === active;
          return (
            <li
              key={member.name}
              className={`min-w-0 xl:basis-0 transition-[flex-grow] ${EASE} ${on ? "xl:grow-[7]" : "xl:grow"}`}
            >
              <div
                className={`grid transition-[grid-template-columns,grid-template-rows] ${EASE} xl:grid-rows-1 ${
                  on
                    ? "grid-rows-[auto_1fr] xl:grid-cols-[1fr_1.15fr]"
                    : "grid-rows-[auto_0fr] xl:grid-cols-[1fr_0fr]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-expanded={on}
                  aria-controls={`team-bio-${idx}`}
                  aria-label={`${member.name}, ${member.role}`}
                  className={`group relative overflow-hidden bg-gray-100 transition-[height] ${EASE} ${
                    on ? "h-[420px] xl:h-[500px] cursor-default" : "h-28 xl:h-[300px] cursor-pointer"
                  }`}
                >
                  <Image
                    src={member.photo}
                    alt=""
                    fill
                    sizes={on ? "(max-width: 1280px) 100vw, 300px" : "(max-width: 1280px) 100vw, 120px"}
                    className={`object-cover object-[center_20%] transition-[filter] duration-500 ${
                      on ? "" : "grayscale group-hover:grayscale-0"
                    }`}
                  />
                  <span
                    className={`xl:hidden absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-left text-white transition-opacity ${
                      on ? "opacity-0" : "opacity-100"
                    }`}
                  >
                    <span className="block font-medium">{member.name}</span>
                    <span className="block text-sm text-white/80">{member.role}</span>
                  </span>
                  <span className="absolute inset-x-0 bottom-0 h-1 bg-decograph-red scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500" />
                </button>

                <div id={`team-bio-${idx}`} className="min-w-0 min-h-0 overflow-hidden" aria-hidden={!on}>
                  <div
                    className={`pt-5 pb-2 xl:py-0 xl:pl-6 xl:w-[320px] xl:max-h-[500px] xl:overflow-y-auto transition-opacity ${
                      on ? "opacity-100 duration-500 delay-300" : "opacity-0 duration-200"
                    }`}
                  >
                    <p className="text-xs uppercase tracking-widest text-decograph-red mb-2">{member.role}</p>
                    <h3 className="type-h3 text-gray-900">{member.name}</h3>
                    <span className="block w-12 h-0.5 bg-decograph-red my-4" />
                    <div className="space-y-3 text-sm leading-relaxed text-gray-600">
                      {member.bio.map((para) => (
                        <p key={para}>{para}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
