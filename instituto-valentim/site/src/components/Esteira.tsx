"use client";

import React, { useEffect, useRef, useState } from "react";
import { HOME_TESTIMONIAL_CARDS } from "@/data/instituto";
import styles from "./Esteira.module.css";

type TestimonialItem = (typeof HOME_TESTIMONIAL_CARDS)[number];

const ROW1: TestimonialItem[] = HOME_TESTIMONIAL_CARDS;
const ROW2_OFFSET = Math.ceil(HOME_TESTIMONIAL_CARDS.length / 2);
const ROW2: TestimonialItem[] = [
  ...HOME_TESTIMONIAL_CARDS.slice(ROW2_OFFSET),
  ...HOME_TESTIMONIAL_CARDS.slice(0, ROW2_OFFSET),
];

function StudentAvatar({ name, img }: { name: string; img?: string }) {
  const [failed, setFailed] = useState(false);

  if (!img || failed) {
    return (
      <span className={styles.avatar} aria-hidden="true">
        {name.trim().charAt(0).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      src={img}
      alt={`Foto de ${name}`}
      className={styles.avatarImg}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

function EsteiraTestimonialCard({
  item,
  hidden,
}: {
  item: TestimonialItem;
  hidden: boolean;
}) {
  return (
    <article className={styles.card} aria-hidden={hidden || undefined}>
      <div className={styles.postHead}>
        <StudentAvatar name={item.name} img={item.img} />
        <div className={styles.authorMeta}>
          <span className={styles.authorName}>{item.name}</span>
          {item.username && (
            <span className={styles.handle}>{item.username}</span>
          )}
        </div>
        <span className={styles.coursePill}>{item.country}</span>
      </div>

      <p className={styles.post}>“{item.body}”</p>
    </article>
  );
}

export function Esteira() {
  const sectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const rows = Array.from(
      section.querySelectorAll<HTMLElement>(`.${styles.row}`)
    );
    if (rows.length < 2) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const narrow = window.matchMedia("(max-width: 900px)");
    const DRIFT = 18;
    let sets = [0, 0];

    const measure = () => {
      sets = rows.map(
        (r) =>
          (r.scrollWidth +
            (parseFloat(getComputedStyle(r).columnGap) || 0)) /
          3
      );
    };

    let drift = 0;
    let last = performance.now();
    let raf = 0;
    let visible = false;

    const frame = (now: number) => {
      raf = 0;
      if (!still) drift += Math.min(64, now - last) * (DRIFT / 1000);
      last = now;
      const speed = narrow.matches ? 0.2 : 0.3;
      const scrolled = still
        ? 0
        : (window.innerHeight - section.getBoundingClientRect().top) * speed;
      const off = scrolled + drift;
      const m = sets.map((w) => (w ? ((off % w) + w) % w : 0));
      rows[0].style.transform = `translate3d(${m[0] - sets[0]}px, 0, 0)`;
      rows[1].style.transform = `translate3d(${-m[1]}px, 0, 0)`;
      if (visible && !still) raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    measure();
    frame(performance.now());

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      last = performance.now();
      if (visible) kick();
    });
    io.observe(section);

    const ro = new ResizeObserver(() => {
      measure();
      kick();
    });
    rows.forEach((r) => ro.observe(r));

    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const renderRow = (items: TestimonialItem[]) =>
    [0, 1, 2].map((copyIdx) =>
      items.map((item, idx) => (
        <EsteiraTestimonialCard
          key={`${copyIdx}-${item.username}-${idx}`}
          item={item}
          hidden={copyIdx > 0}
        />
      ))
    );

  return (
    <div
      ref={sectionRef}
      className={styles.esteira}
      aria-label="Depoimentos de alunos do Instituto Valentim"
    >
      <div className={styles.row}>{renderRow(ROW1)}</div>
      <div className={styles.row}>{renderRow(ROW2)}</div>
    </div>
  );
}
