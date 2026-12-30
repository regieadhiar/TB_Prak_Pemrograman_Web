import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { PROFILE_PAGE_SIZE, getUserEmail, getUserProfile } from "@/lib/queries/users";
import { REPUTATION_POINTS } from "@/lib/reputation";
import { avatarTone, formatMonthYear, formatRelativeTime, formatYear, initials } from "@/lib/format";
import { EditProfileDialog } from "@/components/EditProfileDialog";
import { Pagination } from "@/components/Pagination";
import { ButtonLink, EmptyState, PageBreadcrumb, TagPill } from "@/components/ui";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Profile = NonNullable<Awaited<ReturnType<typeof getUserProfile>>>;

function reputationParts(profile: Profile) {
  const { pointsFromQuestionVotes, pointsFromAnswerVotes, pointsFromAccepted } = profile.reputationBreakdown;
  const parts: string[] = [];
  if (pointsFromAccepted > 0) parts.push(`${pointsFromAccepted} jawaban diterima`);
  if (pointsFromAnswerVotes > 0) parts.push(`${pointsFromAnswerVotes} upvote jawaban`);
  if (pointsFromQuestionVotes > 0) parts.push(`${pointsFromQuestionVotes} upvote pertanyaan`);
  return parts;
}

function reputationFormula(profile: Profile) {
  const parts = reputationParts(profile);
  return parts.length > 0 ? `${profile.reputation} = ${parts.join(" + ")}` : "Belum ada poin reputasi";
}

function reputationCaption(profile: Profile) {
  const parts = reputationParts(profile);
  return parts.length > 0 ? `= ${parts.join(" + ")}` : "Belum ada poin";
}

function answerPreview(body: string) {
  const text = body
    .replace(/```[\s\S]*?```/g, " [kode] ")
    .replace(/[`*_>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 220 ? `${text.slice(0, 220)}…` : text;
}

export default async function ProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; page?: string }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const userId = Number(id);
  if (!Number.isInteger(userId) || userId <= 0) notFound();

  const viewer = await getCurrentUser();
  const [profile, ownerEmail] = await Promise.all([
    getUserProfile(userId, {
      tab: sp.tab === "answers" ? "answers" : "questions",
      page: Number(sp.page),
    }),
    viewer?.id === userId ? getUserEmail(userId) : Promise.resolve(null),
  ]);
  if (!profile) notFound();

  const isOwner = viewer?.id === profile.id;
  const tab = profile.tab;
  const roleLabel = profile.role === "ADMIN" ? "Admin Forum" : "Mahasiswa";
  const avatarClass = avatarTone(profile.id);
  const bioText = profile.bio?.trim() || "Belum ada bio.";
  const editUser = { id: profile.id, name: profile.name, bio: profile.bio, email: ownerEmail ?? "" };
  const formula = reputationFormula(profile);
  const breakdownRows = [
    {
      label: "Upvote pertanyaan",
      count: profile.reputationBreakdown.questionVotes,
      unit: REPUTATION_POINTS.questionUpvote,
      points: profile.reputationBreakdown.pointsFromQuestionVotes,
    },
    {
      label: "Upvote jawaban",
      count: profile.reputationBreakdown.answerVotes,
      unit: REPUTATION_POINTS.answerUpvote,
      points: profile.reputationBreakdown.pointsFromAnswerVotes,
    },
    {
      label: "Jawaban diterima",
      count: profile.reputationBreakdown.acceptedCount,
      unit: REPUTATION_POINTS.acceptedAnswer,
      points: profile.reputationBreakdown.pointsFromAccepted,
    },
  ];
  const buildProfileHref = (nextTab: "questions" | "answers", page = 1) => {
    const params = new URLSearchParams();
    if (nextTab === "answers") params.set("tab", "answers");
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return `/users/${profile.id}${query ? `?${query}` : ""}`;
  };

  const badge = isOwner ? (
    <span className="inline-flex h-5 items-center rounded-[6px] border border-[#E0E7FF] bg-accent px-2.5 text-[9px] font-semibold text-[#4338CA] lg:h-[22px] lg:rounded-[11px] lg:px-3">
      Akun kamu
    </span>
  ) : (
    <span className="inline-flex h-5 items-center rounded-[6px] border border-border bg-[#F8FAFC] px-2.5 text-[9px] font-medium text-muted-foreground lg:h-[22px] lg:rounded-[11px] lg:px-3">
      Profil publik
    </span>
  );

  return (
    <div>
      <div className="hidden lg:block">
        <PageBreadcrumb
          items={[
            { label: "Beranda", href: "/" },
            { label: "Kontributor" },
            { label: profile.name },
          ]}
        />
      </div>

      <div className="lg:mt-4 lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-5">
        {/* Kiri: kartu profil */}
        <section className="lg:rounded-[16px] lg:border lg:border-border lg:bg-card lg:p-5">
          {/* Tampilan ponsel */}
          <div className="lg:hidden">
            <div className="flex items-start gap-3">
              <div
                className={cn(
                  "flex size-14 shrink-0 items-center justify-center rounded-full text-[17px] font-semibold",
                  avatarClass
                )}
              >
                {initials(profile.name)}
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-[19px] leading-[23px] font-bold tracking-[-0.3px] text-foreground">
                  {profile.name}
                </h1>
                <p className="mt-1 text-[10.5px] leading-[13px] text-muted-foreground">{roleLabel}</p>
                <div className="mt-1.5">{badge}</div>
                {isOwner && ownerEmail && (
                  <p className="mt-1.5 text-[10px] leading-[12px] text-muted-foreground">{ownerEmail}</p>
                )}
              </div>
            </div>

            {isOwner && (
              <ButtonLink
                href={`/users/${profile.id}/edit`}
                variant="outline"
                className="mt-4 h-[42px] w-full rounded-[10px] border-border bg-card text-[11.5px] font-semibold text-[#374151] hover:border-border hover:bg-muted hover:text-foreground"
              >
                Edit profil
              </ButtonLink>
            )}

            {!isOwner && (
              <>
                <p className="mt-3.5 text-[11.5px] leading-[18px] text-[#475569]">{bioText}</p>
                <p className="mt-2 text-[9.5px] leading-[11px] text-muted-foreground">
                  Bergabung {formatMonthYear(profile.createdAt)} · {profile.reputation} reputasi
                </p>
              </>
            )}

            <div className="mt-4 grid grid-cols-3 divide-x divide-border rounded-[12px] border border-border bg-card py-3">
              <div className="px-2 text-center">
                <p
                  className="text-[18px] leading-[22px] font-bold text-foreground"
                  title={formula}
                >
                  {profile.reputation}
                </p>
                <p className="mt-1.5 text-[9.5px] leading-[11px] text-muted-foreground">Reputasi</p>
              </div>
              <div className="px-2 text-center">
                <p className="text-[18px] leading-[22px] font-bold text-foreground">{profile.stats.questions}</p>
                <p className="mt-1.5 text-[9.5px] leading-[11px] text-muted-foreground">Pertanyaan</p>
              </div>
              <div className="px-2 text-center">
                <p className="text-[18px] leading-[22px] font-bold text-foreground">{profile.stats.answers}</p>
                <p className="mt-1.5 text-[9.5px] leading-[11px] text-muted-foreground">Jawaban</p>
              </div>
            </div>

            <p
              className="mt-2 text-center text-[10px] leading-[14px] text-muted-foreground"
              title={formula}
            >
              {formula}
            </p>

            {isOwner && (
              <p className="mt-3.5 text-[11.5px] leading-[18px] text-[#475569]">{bioText}</p>
            )}
          </div>

          {/* Tampilan desktop */}
          <div className="hidden lg:block">
            <div className="flex items-start justify-between gap-3">
              <div
                className={cn(
                  "flex size-[88px] shrink-0 items-center justify-center rounded-full text-[30px] font-bold",
                  avatarClass
                )}
              >
                {initials(profile.name)}
              </div>
              {badge}
            </div>

            <h1 className="mt-4 text-[22px] leading-[30px] font-bold tracking-[-0.4px] text-foreground">
              {profile.name}
            </h1>
            <p className="mt-0.5 text-[12px] leading-[15px] text-muted-foreground">{roleLabel}</p>
            <p className="mt-2.5 min-h-[57px] text-[12.5px] leading-[19px] text-[#475569]">{bioText}</p>

            <div className="mt-2 h-px w-full bg-divider" />

            <p className="mt-4 text-[11px] leading-[13px] font-medium text-muted-foreground">Reputasi</p>
            <div className="mt-1 flex flex-wrap items-end gap-x-2 gap-y-1" title={formula}>
              <span className="text-[34px] leading-[41px] font-bold tracking-[-1px] text-primary">
                {profile.reputation}
              </span>
              <span className="pb-1 text-[10.5px] leading-[13px] text-muted-foreground">
                {reputationCaption(profile)}
              </span>
            </div>

            <dl
              aria-label="Rincian reputasi"
              className="mt-3 space-y-1.5 rounded-[10px] border border-border bg-[#FCFCFD] px-3 py-2.5 text-[11px] leading-[15px]"
            >
              {breakdownRows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">
                    {row.label}{" "}
                    <span className="text-faint">
                      ({row.count} × {row.unit})
                    </span>
                  </dt>
                  <dd
                    className={cn(
                      "font-semibold tabular-nums",
                      row.points > 0 ? "text-foreground" : "text-faint"
                    )}
                  >
                    +{row.points}
                  </dd>
                </div>
              ))}
            </dl>

            <dl className="mt-3.5 space-y-3 text-[12px] leading-[15px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Pertanyaan</dt>
                <dd className="font-semibold text-foreground">{profile.stats.questions}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Jawaban</dt>
                <dd className="font-semibold text-foreground">{profile.stats.answers}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Upvote diterima</dt>
                <dd className="font-semibold text-foreground">{profile.stats.upvotesReceived}</dd>
              </div>
            </dl>

            <div className="mt-4 h-px w-full bg-divider" />
            <p className="mt-3 text-[11px] leading-[13px] text-muted-foreground">
              {isOwner && ownerEmail
                ? `${ownerEmail} · sejak ${formatYear(profile.createdAt)}`
                : `Bergabung sejak ${formatYear(profile.createdAt)}`}
            </p>

            {isOwner ? (
              <div className="mt-5">
                <EditProfileDialog user={editUser} />
              </div>
            ) : (
              <p className="mt-5 text-center text-[10.5px] leading-[13px] text-muted-foreground">
                Hanya pemilik akun yang dapat mengedit profil.
              </p>
            )}
          </div>
        </section>

        {/* Kanan: tab pertanyaan dan jawaban */}
        <div className="mt-6 min-w-0 lg:mt-0 lg:pt-1">
          <div className="flex items-center gap-8 border-b border-border lg:gap-9">
            <Link
              href={buildProfileHref("questions")}
              aria-current={tab === "questions" ? "page" : undefined}
              className={cn(
                "relative px-[5px] pb-2.5 text-[12px] leading-[15px] transition-colors lg:text-[14px] lg:leading-[17px]",
                tab === "questions"
                  ? "font-semibold text-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary"
                  : "font-medium text-muted-foreground hover:text-foreground"
              )}
            >
              Pertanyaan ({profile.stats.questions})
            </Link>
            <Link
              href={buildProfileHref("answers")}
              aria-current={tab === "answers" ? "page" : undefined}
              className={cn(
                "relative px-[5px] pb-2.5 text-[12px] leading-[15px] transition-colors lg:text-[14px] lg:leading-[17px]",
                tab === "answers"
                  ? "font-semibold text-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary"
                  : "font-medium text-muted-foreground hover:text-foreground"
              )}
            >
              Jawaban ({profile.stats.answers})
            </Link>
          </div>

          {tab === "questions" ? (
            profile.questions.length > 0 ? (
              <>
                <ul className="mt-4 space-y-3 lg:mt-5">
                {profile.questions.map((question) => (
                  <li key={question.id}>
                    <article className="flex items-start gap-3 rounded-[12px] border border-border bg-card p-3.5 transition hover:border-brand-border hover:shadow-card lg:min-h-[100px] lg:items-center lg:gap-0 lg:px-4 lg:py-4 lg:shadow-card">
                      <div className="w-6 shrink-0 text-center lg:w-9">
                        <p className="text-[12px] leading-[15px] font-semibold text-foreground lg:text-[16px] lg:leading-[19px] lg:font-bold">
                          {question._count.votes}
                        </p>
                        <p className="mt-1 text-[8px] leading-[10px] text-muted-foreground lg:text-[10px] lg:leading-[12px]">
                          vote
                        </p>
                      </div>

                      <div className="min-w-0 flex-1 lg:pl-3.5">
                        <Link
                          href={`/questions/${question.id}`}
                          className="block text-[12.5px] leading-[18px] font-semibold text-foreground transition hover:text-primary lg:text-[15.5px] lg:leading-[19px]"
                        >
                          {question.title}
                        </Link>

                        <p className="mt-1 text-[9.5px] leading-[11px] text-muted-foreground lg:hidden">
                          {question._count.answers} jawaban · {formatRelativeTime(question.createdAt)}
                        </p>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 lg:mt-2.5">
                          {question.tags.map((qt) => (
                            <Link key={qt.tag.slug} href={`/?tag=${qt.tag.slug}`}>
                              <TagPill className="h-6 rounded-[6px] px-2.5 text-[9px] font-medium lg:text-[10.5px]">
                                {qt.tag.name}
                              </TagPill>
                            </Link>
                          ))}
                          <span className="hidden text-[11px] leading-[13px] text-muted-foreground lg:inline">
                            {question._count.answers} jawaban · {formatRelativeTime(question.createdAt)}
                          </span>
                        </div>
                      </div>

                      <ChevronDown
                        aria-hidden="true"
                        strokeWidth={1.6}
                        className="mt-1 hidden size-3 shrink-0 self-center text-faint lg:block"
                      />
                    </article>
                  </li>
                ))}
                </ul>
                <Pagination
                  page={profile.page}
                  pages={profile.pages}
                  total={profile.total}
                  pageSize={PROFILE_PAGE_SIZE}
                  itemLabel="pertanyaan"
                  buildHref={(page) => buildProfileHref("questions", page)}
                />
              </>
            ) : (
              <EmptyState
                className="mt-4 lg:mt-5"
                title="Belum ada pertanyaan."
                description={
                  isOwner
                    ? "Mulai diskusi dengan mengajukan pertanyaan pertamamu."
                    : `${profile.name} belum membuat pertanyaan.`
                }
                action={isOwner ? <ButtonLink href="/questions/new">Ajukan pertanyaan</ButtonLink> : undefined}
              />
            )
          ) : profile.answers.length > 0 ? (
            <>
              <div className="mt-4 flex items-center justify-between gap-3 lg:mt-5">
                <h2 className="text-[14px] leading-[19px] font-semibold text-foreground lg:text-[16px]">
                  Jawaban terbaru
                </h2>
                <span className="text-[10px] leading-[13px] text-muted-foreground lg:text-[11px]">
                  {profile.stats.answers} total
                </span>
              </div>
              <ul className="mt-3 space-y-2">
                {profile.answers.map((answer) => (
                  <li
                    key={answer.id}
                    className="relative overflow-hidden rounded-[12px] border border-border bg-[#FCFCFD] py-3 pr-3.5 pl-5 lg:min-h-[88px] lg:px-5 lg:py-3.5"
                  >
                    <span aria-hidden="true" className="absolute top-0 left-0 h-full w-[3px] rounded-[2px] bg-primary" />
                    <Link
                      href={`/questions/${answer.questionId}`}
                      className="line-clamp-2 block text-[12.5px] leading-[19px] text-[#334155] transition hover:text-foreground"
                    >
                      {answerPreview(answer.body)}
                    </Link>
                    <p className="mt-2 text-[10.5px] leading-[13px] text-muted-foreground">
                      pada{" "}
                      <Link
                        href={`/questions/${answer.questionId}`}
                        className="font-medium text-[#475569] transition hover:text-primary"
                      >
                        “{answer.question.title}”
                      </Link>{" "}
                      · {answer._count.votes} vote · {formatRelativeTime(answer.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
              <Pagination
                page={profile.page}
                pages={profile.pages}
                total={profile.total}
                pageSize={PROFILE_PAGE_SIZE}
                itemLabel="jawaban"
                buildHref={(page) => buildProfileHref("answers", page)}
              />
            </>
          ) : (
            <EmptyState
              className="mt-4 lg:mt-5"
              title="Belum ada jawaban."
              description={
                isOwner
                  ? "Bantu jawab pertanyaan lain dan kumpulkan reputasi."
                  : `${profile.name} belum menjawab pertanyaan.`
              }
              action={
                isOwner ? (
                  <ButtonLink href="/">Lihat pertanyaan</ButtonLink>
                ) : undefined
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
