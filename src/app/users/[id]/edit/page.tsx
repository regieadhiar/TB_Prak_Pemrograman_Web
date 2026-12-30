import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getUserEmail, getUserProfile } from "@/lib/queries/users";
import { ProfileForm } from "@/components/ProfileForm";

export const dynamic = "force-dynamic";

export default async function EditProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = Number(id);
  if (!Number.isInteger(userId) || userId <= 0) notFound();

  const viewer = await getCurrentUser();
  if (!viewer) redirect("/login");
  if (viewer.id !== userId) redirect(`/users/${userId}`);

  const [profile, email] = await Promise.all([getUserProfile(userId), getUserEmail(userId)]);
  if (!profile) notFound();

  return (
    <div className="mx-auto w-full max-w-[480px]">
      <h1 className="text-[22px] leading-[28px] font-bold tracking-[-0.4px] text-foreground lg:text-[24px]">
        Edit Profil
      </h1>
      <p className="mt-1.5 text-[11.5px] leading-[18px] text-muted-foreground lg:text-[12.5px]">
        Nama dan bio ini tampil di profil publik serta di setiap pertanyaan dan jawabanmu.
      </p>

      <section className="mt-5 rounded-[14px] border border-border bg-card p-4 lg:mt-6 lg:rounded-[16px] lg:p-5">
        <ProfileForm
          user={{
            id: profile.id,
            name: profile.name,
            bio: profile.bio,
            email: email ?? "",
          }}
          variant="page"
          cancelHref={`/users/${profile.id}`}
        />
      </section>
    </div>
  );
}
