"use client";

import Link from "next/link";
import {
  useEffect,
  useState,
} from "react";

export type HomeDepartment = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
};

type Props = {
  departments: HomeDepartment[];

  onDepartmentChange?: (
    slug: string
  ) => void;
};

export default function DepartmentShowcase({
  departments,
  onDepartmentChange,
}: Props) {
  const [
    activeIndex,
    setActiveIndex,
  ] = useState(0);

  useEffect(() => {
    if (departments.length === 0) {
      return;
    }

    onDepartmentChange?.(
      departments[0].slug
    );
  }, [
    departments,
    onDepartmentChange,
  ]);

  useEffect(() => {
    if (
      departments.length <= 1
    ) {
      return;
    }

    const interval =
      window.setInterval(() => {
        setActiveIndex(
          (current) => {
            const nextIndex =
              (current + 1) %
              departments.length;

            onDepartmentChange?.(
              departments[
                nextIndex
              ].slug
            );

            return nextIndex;
          }
        );
      }, 6000);

    return () =>
      window.clearInterval(
        interval
      );
  }, [
    departments,
    onDepartmentChange,
  ]);

  const changeDepartment = (
    index: number
  ) => {
    setActiveIndex(index);

    onDepartmentChange?.(
      departments[index].slug
    );
  };

  const previous = () => {
    const newIndex =
      (activeIndex -
        1 +
        departments.length) %
      departments.length;

    changeDepartment(
      newIndex
    );
  };

  const next = () => {
    const newIndex =
      (activeIndex + 1) %
      departments.length;

    changeDepartment(
      newIndex
    );
  };

  if (
    departments.length === 0
  ) {
    return null;
  }

  return (
    <section className="relative overflow-hidden py-20">
      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm uppercase tracking-[0.3em] text-gray-500">
            Explore Artora
          </p>

          <h1 className="text-4xl md:text-6xl font-bold mt-4">
            Shop by Department
          </h1>

          <p className="text-gray-600 mt-5 text-lg">
            Discover products from
            independent sellers across
            different collections.
          </p>
        </div>

        <div className="relative mt-14">

          <div className="flex items-center justify-center gap-3 md:gap-5 min-h-[470px] overflow-hidden">

            {departments.map(
              (
                department,
                index
              ) => {
                const isActive =
                  index ===
                  activeIndex;

                return (
                  <button
                    key={
                      department.id
                    }
                    type="button"
                    onClick={() =>
                      changeDepartment(
                        index
                      )
                    }
                    className={`
                      group
                      relative
                      overflow-hidden
                      rounded-3xl
                      transition-all
                      duration-500
                      ease-out
                      shrink-0

                      ${
                        isActive
                          ? "w-[260px] md:w-[380px] h-[430px]"
                          : "w-[65px] md:w-[90px] h-[350px]"
                      }
                    `}
                  >
                    {department.image ? (
                      <img
                        src={
                          department.image
                        }
                        alt={
                          department.name
                        }
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gray-800" />
                    )}

                    <div
                      className={`
                        absolute inset-0
                        ${
                          isActive
                            ? "bg-black/35"
                            : "bg-black/50"
                        }
                      `}
                    />

                    {isActive ? (
                      <div className="absolute inset-x-0 bottom-0 p-7 text-left text-white">

                        <p className="text-sm uppercase tracking-[0.25em] text-white/70">
                          Department
                        </p>

                        <h2 className="text-3xl font-bold mt-2">
                          {
                            department.name
                          }
                        </h2>

                        <p className="text-white/80 mt-3 text-sm leading-6">
                          {department.description ??
                            "Discover products in this department."}
                        </p>

                        <Link
                          href={`/departments/${department.slug}`}
                          onClick={(
                            event
                          ) =>
                            event.stopPropagation()
                          }
                          className="inline-flex mt-6 bg-white text-black px-5 py-3 rounded-full font-medium"
                        >
                          Explore Department
                        </Link>
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">

                        <span
                          className="text-white font-semibold whitespace-nowrap"
                          style={{
                            writingMode:
                              "vertical-rl",

                            transform:
                              "rotate(180deg)",
                          }}
                        >
                          {
                            department.name
                          }
                        </span>
                      </div>
                    )}
                  </button>
                );
              }
            )}

          </div>

          {departments.length >
            1 && (
            <>
              <button
                type="button"
                onClick={
                  previous
                }
                className="absolute left-0 md:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white shadow"
              >
                ←
              </button>

              <button
                type="button"
                onClick={
                  next
                }
                className="absolute right-0 md:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white shadow"
              >
                →
              </button>
            </>
          )}
        </div>

        <div className="flex justify-center gap-2 mt-8">
          {departments.map(
            (
              department,
              index
            ) => (
              <button
                key={
                  department.id
                }
                onClick={() =>
                  changeDepartment(
                    index
                  )
                }
                className={`
                  h-2 rounded-full transition-all
                  ${
                    index ===
                    activeIndex
                      ? "w-8 bg-black"
                      : "w-2 bg-gray-300"
                  }
                `}
                aria-label={`Select ${department.name}`}
              />
            )
          )}
        </div>
      </div>
    </section>
  );
}