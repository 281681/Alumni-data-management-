import React from 'react';

const About = () => {
  return (
    <div className="bg-white">
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
                About AlumniConnect
              </h1>
              <p className="mt-6 text-lg text-gray-600 leading-7">
                AlumniConnect is a platform designed to strengthen the bond between alumni,
                students, and institutions. We provide tools for networking, mentorship,
                events, and opportunities so that communities can thrive beyond graduation.
              </p>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="rounded-lg border border-gray-200 p-6">
                  <p className="text-3xl font-bold text-primary-600">10k+</p>
                  <p className="mt-1 text-sm text-gray-600">Alumni profiles</p>
                </div>
                <div className="rounded-lg border border-gray-200 p-6">
                  <p className="text-3xl font-bold text-primary-600">500+</p>
                  <p className="mt-1 text-sm text-gray-600">Mentorship matches</p>
                </div>
                <div className="rounded-lg border border-gray-200 p-6">
                  <p className="text-3xl font-bold text-primary-600">200+</p>
                  <p className="mt-1 text-sm text-gray-600">Events hosted</p>
                </div>
              </div>
            </div>

            <div>
              <div className="aspect-w-16 aspect-h-12 w-full overflow-hidden rounded-xl border border-gray-200">
                <img
                  src="/alumni-group-1.jpeg"
                  alt="Alumni community"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="overflow-hidden rounded-lg border border-gray-200">
                  <img
                    src="/imagesalumni-group-2.jpeg"
                    alt="Networking event"
                    className="h-40 w-full object-cover"
                  />
                </div>
                <div className="overflow-hidden rounded-lg border border-gray-200">
                  <img
                    src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1200&auto=format&fit=crop"
                    alt="Campus"
                    className="h-40 w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
              <h2 className="text-2xl font-bold text-gray-900">Our Mission</h2>
            </div>
            <div className="md:col-span-2 space-y-4">
              <p className="text-gray-600">
                We aim to create meaningful connections that open doors to mentorship,
                collaboration, and career growth. By centralizing alumni and student
                engagement, we help institutions build lasting communities.
              </p>
              <p className="text-gray-600">
                Whether you are looking to reconnect with classmates, offer guidance,
                or discover opportunities, AlumniConnect is here to make that simple
                and impactful.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl font-bold text-gray-900 text-center">What We Offer</h2>
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900">Alumni Directory</h3>
              <p className="mt-2 text-sm text-gray-600">
                Discover alumni across industries and regions to network and reconnect.
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900">Mentorship</h3>
              <p className="mt-2 text-sm text-gray-600">
                Pair experienced alumni with students and recent graduates for guidance.
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900">Events</h3>
              <p className="mt-2 text-sm text-gray-600">
                Organize and discover reunions, webinars, and community gatherings.
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900">Opportunities</h3>
              <p className="mt-2 text-sm text-gray-600">
                Explore internships and jobs shared by the community and partners.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;



