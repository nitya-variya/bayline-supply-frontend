import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import type { TouchEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  Pause,
  Play,
  RotateCw,
} from "lucide-react";

import { getHero } from "@/services/heroApi";
import styles from "./Hero.module.scss";

function HeroSkeleton() {
  return (
    <section
      className={styles.heroSection}
      aria-label="Bayline Supply Hero Loading"
      aria-busy="true"
    >
      <div className={styles.heroContainer}>
        <div className={styles.skeletonSlider}>
          <div className={styles.heroInner}>
            <div className={styles.heroContent}>
              <div
                className={`${styles.skeletonBase} ${styles.skeletonEyebrow}`}
              />
              <div
                className={`${styles.skeletonBase} ${styles.skeletonHeadline1}`}
              />
              <div
                className={`${styles.skeletonBase} ${styles.skeletonHeadline2}`}
              />
            </div>

            <div className={styles.paginationWrapper} aria-hidden="true">
              <div className={styles.dotsList}>
                <div className={styles.skeletonDotItem} />
                <div className={styles.skeletonDotItem} />
                <div className={styles.skeletonDotItem} />
                <div className={styles.skeletonDotItem} />
              </div>

              <div
                className={`${styles.skeletonBase} ${styles.skeletonPlayCircle}`}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Hero() {
  const {
    data: hero,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["hero"],
    queryFn: getHero,
    staleTime: 5 * 60 * 1000,
  });

  const slides = useMemo(() => hero?.slides ?? [], [hero?.slides]);
  const slideCount = slides.length;

  const [currentSlide, setCurrentSlide] = useState(0);
  const safeCurrentSlide = slideCount > 0 ? currentSlide % slideCount : 0;
  const [isFirstImageLoaded, setIsFirstImageLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const [isPlaying, setIsPlaying] = useState(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return false;
    }
    return true;
  });
  const [isHovered, setIsHovered] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const firstImageRef = useRef<HTMLImageElement | null>(null);

  // Check if first image is already loaded from cache
  useEffect(() => {
    if (firstImageRef.current && firstImageRef.current.complete) {
      setIsFirstImageLoaded(true);
    }
  }, [slides]);

  // Listen to prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
      if (event.matches) {
        setIsPlaying(false);
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const nextSlide = useCallback(() => {
    if (slideCount === 0) return;
    setCurrentSlide((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const prevSlide = useCallback(() => {
    if (slideCount === 0) return;
    setCurrentSlide((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  // Auto rotation: respects prefers-reduced-motion and doesn't start moving until first image is loaded
  useEffect(() => {
    if (
      !isPlaying ||
      isHovered ||
      prefersReducedMotion ||
      !isFirstImageLoaded ||
      slideCount <= 1
    ) {
      return;
    }
    const timer = window.setInterval(nextSlide, 5500);
    return () => window.clearInterval(timer);
  }, [isPlaying, isHovered, prefersReducedMotion, isFirstImageLoaded, slideCount, nextSlide]);

  const handleTogglePlay = () => {
    if (!isPlaying) {
      setPrefersReducedMotion(false);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") prevSlide();
      if (event.key === "ArrowRight") nextSlide();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [prevSlide, nextSlide]);

  // Touch navigation
  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const touchEndX = event.changedTouches[0].clientX;
    const difference = touchStartX.current - touchEndX;

    if (Math.abs(difference) > 40) {
      if (difference > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }

    touchStartX.current = null;
  };

  // Loading Skeleton State
  if (isPending) {
    return <HeroSkeleton />;
  }

  // Error State
  if (isError || !hero) {
    return (
      <section
        className={styles.heroSection}
        aria-label="Bayline Supply Hero Error"
      >
        <div className={styles.heroContainer}>
          <div className={styles.errorCard} role="alert">
            <p>
              {error instanceof Error
                ? error.message
                : "Unable to load hero content."}
            </p>
            <button
              type="button"
              className={styles.retryButton}
              onClick={() => refetch()}
            >
              <RotateCw size={14} style={{ marginRight: "6px" }} />
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  const rawHeading = (hero.heading || "").trim();
  const sentenceLines = rawHeading.split(/(?<=\.)\s+/).filter(Boolean);
  const headingLines = (() => {
    if (sentenceLines.length >= 2) {
      return [sentenceLines[0], sentenceLines.slice(1).join(" ")];
    }
    const words = rawHeading.split(/\s+/).filter(Boolean);
    if (words.length <= 2) {
      return [rawHeading];
    }
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
  })();

  return (
    <section
      className={styles.heroSection}
      aria-label="Bayline Supply Hero Overview"
    >
      <div className={styles.heroContainer}>
        {slideCount > 0 && (
          <div
            className={styles.sliderWrapper}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onFocus={() => setIsHovered(true)}
              onBlur={(event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget as Node | null
                  )
                ) {
                  setIsHovered(false);
                }
              }}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              role="region"
              aria-roledescription="carousel"
              aria-label="Automotive facility and operations gallery"
            >
              <div className={styles.slidesContainer}>
                {slides.map((slide, index) => {
                  const isActive = index === safeCurrentSlide;

                  return (
                    <div
                      key={slide.id}
                      className={`${styles.slideItem} ${isActive ? styles.active : ""
                        }`}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`Slide ${index + 1} of ${slideCount}: ${slide.label}`}
                      aria-hidden={!isActive}
                    >
                      <img
                        ref={index === 0 ? firstImageRef : undefined}
                        src={slide.image}
                        alt={slide.label}
                        loading={index === 0 ? "eager" : "lazy"}
                        onLoad={() => {
                          if (index === 0) {
                            setIsFirstImageLoaded(true);
                          }
                        }}
                      />

                      <div
                        className={styles.slideGradient}
                        aria-hidden="true"
                      />

                    </div>
                  );
                })}
              </div>

              <div className={styles.heroInner}>
                <div className={styles.heroContent}>
                  <p className={styles.eyebrow}>{hero.eyebrow}</p>

                  <h1 className={styles.headline}>
                    {headingLines.map((line, index) => (
                      <span key={`${index}-${line}`}>{line}</span>
                    ))}
                  </h1>

                  <Link to="/shop" className={styles.heroAction}>
                    Shop commercial parts
                    <ChevronRight size={17} aria-hidden="true" />
                  </Link>
                </div>

                {slideCount > 1 && (
                  <div
                    className={styles.paginationWrapper}
                    aria-label="Slider pagination controls"
                  >
                    <div className={styles.dotsList}>
                      {slides.map((slide, index) => {
                        const isActive = index === safeCurrentSlide;

                        return (
                          <button
                            key={slide.id}
                            type="button"
                            className={`${styles.dotButton} ${
                              isActive ? styles.active : ""
                            }`}
                            onClick={() => setCurrentSlide(index)}
                            aria-label={`Go to slide ${index + 1}: ${slide.label}`}
                            aria-current={isActive ? "true" : undefined}
                          >
                            <span className={styles.dotBar} />
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      className={styles.playPauseBtn}
                      onClick={handleTogglePlay}
                      aria-label={
                        isPlaying
                          ? "Pause automatic slide rotation"
                          : "Start automatic slide rotation"
                      }
                      title={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                    </button>
                  </div>
                )}
              </div>
            </div>
        )}
      </div>
    </section>
  );
}
