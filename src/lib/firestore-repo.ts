import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore"
import { auth, db, handleFirestoreError, OperationType } from "./firebase"
import {
  assertBoundedText,
  assertIntegerRupiah,
  assertValidId,
  DEFAULT_CATEGORIES,
  validateTransactionInput,
  type AccountDoc,
  type AccountType,
  type CategoryDoc,
  type CategoryType,
  type ColorToken,
  type MemberDoc,
  type MemberRole,
  type TransactionDoc,
  type TransactionInput,
} from "./models"

const DEFAULT_QUERY_LIMIT = 200

function requireUid(): string {
  const uid = auth.currentUser?.uid
  if (!uid) {
    throw new Error("User must be signed in")
  }
  return uid
}

function makeDocId(prefix: string): string {
  const random =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  return `${prefix}-${random}`
}

export async function syncUserProfile(params: {
  uid: string
  email: string
  displayName: string
  defaultHouseholdId?: string | null
}): Promise<void> {
  const uid = assertValidId(params.uid, "uid")
  const path = `users/${uid}`
  try {
    const userRef = doc(db, "users", uid)
    const snap = await getDoc(userRef)
    const displayName = assertBoundedText(params.displayName, "display_name", 1, 80)
    const email = assertBoundedText(params.email, "email", 3, 254)
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid,
        email,
        display_name: displayName,
        default_household_id: params.defaultHouseholdId ?? null,
        created_at: serverTimestamp(),
        updated_at: serverTimestamp(),
      })
    } else {
      await updateDoc(userRef, {
        email,
        display_name: displayName,
        ...(params.defaultHouseholdId !== undefined
          ? { default_household_id: params.defaultHouseholdId }
          : {}),
        updated_at: serverTimestamp(),
      })
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path)
  }
}

export async function createHouseholdWithDefaults(params: {
  householdName: string
  ownerName: string
  timezone?: string
}): Promise<{ householdId: string; ownerMemberId: string }> {
  const uid = requireUid()
  const householdId = makeDocId("hh")
  const ownerMemberId = makeDocId("mem")
  const householdName = assertBoundedText(params.householdName, "name", 1, 80)
  const ownerName = assertBoundedText(params.ownerName, "owner_name", 1, 60)
  const timezone = assertBoundedText(params.timezone ?? "Asia/Jakarta", "timezone", 1, 64)
  const path = `households/${householdId}`

  try {
    const batch = writeBatch(db)
    const now = serverTimestamp()

    batch.set(doc(db, "households", householdId), {
      name: householdName,
      timezone,
      owner_uid: uid,
      created_at: now,
      updated_at: now,
      deleted_at: null,
    })

    batch.set(doc(db, "households", householdId, "access", uid), {
      household_id: householdId,
      uid,
      member_id: ownerMemberId,
      role: "owner",
      active: true,
      invite_id: null,
      created_at: now,
      updated_at: now,
    })

    batch.set(doc(db, "households", householdId, "members", ownerMemberId), {
      household_id: householdId,
      name: ownerName,
      role: "owner",
      user_id: uid,
      updated_by: null,
      created_at: now,
      updated_at: now,
      deleted_at: null,
    })

    batch.set(doc(db, "users", uid, "households", householdId), {
      household_id: householdId,
      household_name: householdName,
      role: "owner",
      joined_at: now,
    })

    for (const cat of DEFAULT_CATEGORIES) {
      batch.set(doc(db, "households", householdId, "categories", cat.id), {
        household_id: householdId,
        name: cat.name,
        type: cat.type,
        icon: cat.icon,
        color_token: cat.color_token,
        sort_order: cat.sort_order,
        updated_by: null,
        created_at: now,
        updated_at: now,
        deleted_at: null,
      })
    }

    await batch.commit()
    return { householdId, ownerMemberId }
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path)
  }
}

export async function createHouseholdInvite(householdId: string): Promise<string> {
  const uid = requireUid()
  const hhId = assertValidId(householdId, "household_id")
  const inviteId = makeDocId("inv")
  const path = `households/${hhId}/invites/${inviteId}`

  try {
    const now = serverTimestamp()
    await setDoc(doc(db, "households", hhId, "invites", inviteId), {
      household_id: hhId,
      role: "member",
      status: "open",
      created_by_uid: uid,
      accepted_by_uid: null,
      created_at: now,
      updated_at: now,
    })
    return inviteId
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path)
  }
}

export async function acceptHouseholdInvite(params: {
  householdId: string
  inviteId: string
  householdName: string
  memberName: string
}): Promise<{ memberId: string }> {
  const uid = requireUid()
  const hhId = assertValidId(params.householdId, "household_id")
  const inviteId = assertValidId(params.inviteId, "invite_id")
  const householdName = assertBoundedText(params.householdName, "household_name", 1, 80)
  const memberName = assertBoundedText(params.memberName, "name", 1, 60)
  const memberId = makeDocId("mem")
  const path = `households/${hhId}/invites/${inviteId}`

  try {
    const batch = writeBatch(db)
    const now = serverTimestamp()

    batch.update(doc(db, "households", hhId, "invites", inviteId), {
      status: "accepted",
      accepted_by_uid: uid,
      updated_at: now,
    })

    batch.set(doc(db, "households", hhId, "access", uid), {
      household_id: hhId,
      uid,
      member_id: memberId,
      role: "member",
      active: true,
      invite_id: inviteId,
      created_at: now,
      updated_at: now,
    })

    batch.set(doc(db, "households", hhId, "members", memberId), {
      household_id: hhId,
      name: memberName,
      role: "member",
      user_id: uid,
      updated_by: null,
      created_at: now,
      updated_at: now,
      deleted_at: null,
    })

    batch.set(doc(db, "users", uid, "households", hhId), {
      household_id: hhId,
      household_name: householdName,
      role: "member",
      joined_at: now,
    })

    await batch.commit()
    return { memberId }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path)
  }
}

export async function syncUserHouseholdName(params: {
  householdId: string
  householdName: string
  role: MemberRole
}): Promise<void> {
  const uid = requireUid()
  const hhId = assertValidId(params.householdId, "household_id")
  const householdName = assertBoundedText(params.householdName, "household_name", 1, 80)
  const path = `users/${uid}/households/${hhId}`
  try {
    await updateDoc(doc(db, "users", uid, "households", hhId), {
      household_name: householdName,
      role: params.role,
    })
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path)
  }
}

export async function listUserHouseholds(): Promise<
  Array<{ household_id: string; household_name: string; role: MemberRole }>
> {
  const uid = requireUid()
  const path = `users/${uid}/households`
  try {
    const q = query(collection(db, "users", uid, "households"), limit(20))
    const snap = await getDocs(q)
    return snap.docs.map((d) => d.data() as { household_id: string; household_name: string; role: MemberRole })
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path)
  }
}

export async function getHouseholdAccess(householdId: string): Promise<{
  household_id: string
  uid: string
  member_id: string
  role: MemberRole
  active: boolean
} | null> {
  const uid = requireUid()
  const hhId = assertValidId(householdId, "household_id")
  const path = `households/${hhId}/access/${uid}`
  try {
    const snap = await getDoc(doc(db, "households", hhId, "access", uid))
    if (!snap.exists()) return null
    return snap.data() as {
      household_id: string
      uid: string
      member_id: string
      role: MemberRole
      active: boolean
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path)
  }
}

export async function getHousehold(householdId: string): Promise<{
  id: string
  name: string
  timezone: string
  owner_uid: string
} | null> {
  const hhId = assertValidId(householdId, "household_id")
  const path = `households/${hhId}`
  try {
    const snap = await getDoc(doc(db, "households", hhId))
    if (!snap.exists()) return null
    const data = snap.data() as {
      name: string
      timezone: string
      owner_uid: string
    }
    return { id: snap.id, ...data }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path)
  }
}

export async function listOpenInvites(householdId: string): Promise<
  Array<{ id: string; status: string }>
> {
  const hhId = assertValidId(householdId, "household_id")
  const path = `households/${hhId}/invites`
  try {
    const q = query(
      collection(db, "households", hhId, "invites"),
      where("household_id", "==", hhId),
      where("status", "==", "open"),
      limit(10)
    )
    const snap = await getDocs(q)
    return snap.docs.map((d) => ({
      id: d.id,
      status: String((d.data() as { status: string }).status),
    }))
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path)
  }
}

export async function listActiveMembers(householdId: string): Promise<MemberDoc[]> {
  const hhId = assertValidId(householdId, "household_id")
  const path = `households/${hhId}/members`
  try {
    const q = query(
      collection(db, "households", hhId, "members"),
      where("household_id", "==", hhId),
      where("deleted_at", "==", null),
      limit(50)
    )
    const snap = await getDocs(q)
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MemberDoc, "id">) }))
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path)
  }
}

export async function createMember(params: {
  householdId: string
  name: string
  role?: MemberRole
  userId?: string | null
}): Promise<string> {
  requireUid()
  const hhId = assertValidId(params.householdId, "household_id")
  const memberId = makeDocId("mem")
  const path = `households/${hhId}/members/${memberId}`
  try {
    const now = serverTimestamp()
    await setDoc(doc(db, "households", hhId, "members", memberId), {
      household_id: hhId,
      name: assertBoundedText(params.name, "name", 1, 60),
      role: params.role ?? "member",
      user_id: params.userId ? assertValidId(params.userId, "user_id") : null,
      updated_by: null,
      created_at: now,
      updated_at: now,
      deleted_at: null,
    })
    return memberId
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path)
  }
}

export async function listActiveAccounts(householdId: string): Promise<AccountDoc[]> {
  const hhId = assertValidId(householdId, "household_id")
  const path = `households/${hhId}/accounts`
  try {
    const q = query(
      collection(db, "households", hhId, "accounts"),
      where("household_id", "==", hhId),
      where("deleted_at", "==", null),
      limit(100)
    )
    const snap = await getDocs(q)
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<AccountDoc, "id">) }))
      .sort((a, b) => a.sort_order - b.sort_order)
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path)
  }
}

export async function createAccount(params: {
  householdId: string
  name: string
  type: AccountType
  institution?: string | null
  openingBalance?: number
  sortOrder?: number
}): Promise<string> {
  requireUid()
  const hhId = assertValidId(params.householdId, "household_id")
  const accountId = makeDocId("acc")
  const path = `households/${hhId}/accounts/${accountId}`
  try {
    const now = serverTimestamp()
    const openingBalance = assertIntegerRupiah(
      params.openingBalance ?? 0,
      "opening_balance",
      { allowNegative: true, allowZero: true }
    )
    await setDoc(doc(db, "households", hhId, "accounts", accountId), {
      household_id: hhId,
      name: assertBoundedText(params.name, "name", 1, 60),
      type: params.type,
      institution:
        params.institution && params.institution.trim().length > 0
          ? assertBoundedText(params.institution, "institution", 1, 60)
          : null,
      opening_balance: openingBalance,
      sort_order: params.sortOrder ?? 0,
      updated_by: null,
      created_at: now,
      updated_at: now,
      deleted_at: null,
    })
    return accountId
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path)
  }
}

export async function updateAccount(params: {
  householdId: string
  accountId: string
  updatedByMemberId: string
  name?: string
  type?: AccountType
  institution?: string | null
  openingBalance?: number
  sortOrder?: number
}): Promise<void> {
  requireUid()
  const hhId = assertValidId(params.householdId, "household_id")
  const accountId = assertValidId(params.accountId, "account_id")
  const updatedBy = assertValidId(params.updatedByMemberId, "updated_by")
  const path = `households/${hhId}/accounts/${accountId}`
  try {
    const patch: Record<string, unknown> = {
      updated_by: updatedBy,
      updated_at: serverTimestamp(),
    }
    if (params.name !== undefined) {
      patch.name = assertBoundedText(params.name, "name", 1, 60)
    }
    if (params.type !== undefined) {
      patch.type = params.type
    }
    if (params.institution !== undefined) {
      patch.institution =
        params.institution && params.institution.trim().length > 0
          ? assertBoundedText(params.institution, "institution", 1, 60)
          : null
    }
    if (params.openingBalance !== undefined) {
      patch.opening_balance = assertIntegerRupiah(
        params.openingBalance,
        "opening_balance",
        { allowNegative: true, allowZero: true }
      )
    }
    if (params.sortOrder !== undefined) {
      patch.sort_order = params.sortOrder
    }
    await updateDoc(doc(db, "households", hhId, "accounts", accountId), patch)
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path)
  }
}

export async function softDeleteAccount(params: {
  householdId: string
  accountId: string
  updatedByMemberId: string
}): Promise<void> {
  requireUid()
  const hhId = assertValidId(params.householdId, "household_id")
  const accountId = assertValidId(params.accountId, "account_id")
  const updatedBy = assertValidId(params.updatedByMemberId, "updated_by")
  const path = `households/${hhId}/accounts/${accountId}`
  try {
    const now = serverTimestamp()
    await updateDoc(doc(db, "households", hhId, "accounts", accountId), {
      deleted_at: now,
      updated_by: updatedBy,
      updated_at: now,
    })
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path)
  }
}

export async function listActiveCategories(householdId: string): Promise<CategoryDoc[]> {
  const hhId = assertValidId(householdId, "household_id")
  const path = `households/${hhId}/categories`
  try {
    const q = query(
      collection(db, "households", hhId, "categories"),
      where("household_id", "==", hhId),
      where("deleted_at", "==", null),
      limit(100)
    )
    const snap = await getDocs(q)
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<CategoryDoc, "id">) }))
      .sort((a, b) => a.sort_order - b.sort_order)
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path)
  }
}

export async function createCategory(params: {
  householdId: string
  name: string
  type: CategoryType
  icon?: string | null
  colorToken?: ColorToken | null
  sortOrder?: number
}): Promise<string> {
  requireUid()
  const hhId = assertValidId(params.householdId, "household_id")
  const categoryId = makeDocId("cat")
  const path = `households/${hhId}/categories/${categoryId}`
  try {
    const now = serverTimestamp()
    await setDoc(doc(db, "households", hhId, "categories", categoryId), {
      household_id: hhId,
      name: assertBoundedText(params.name, "name", 1, 60),
      type: params.type,
      icon: params.icon ? assertBoundedText(params.icon, "icon", 1, 40) : null,
      color_token: params.colorToken ?? null,
      sort_order: params.sortOrder ?? 0,
      updated_by: null,
      created_at: now,
      updated_at: now,
      deleted_at: null,
    })
    return categoryId
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path)
  }
}

export async function softDeleteCategory(params: {
  householdId: string
  categoryId: string
  updatedByMemberId: string
}): Promise<void> {
  requireUid()
  const hhId = assertValidId(params.householdId, "household_id")
  const categoryId = assertValidId(params.categoryId, "category_id")
  const updatedBy = assertValidId(params.updatedByMemberId, "updated_by")
  const path = `households/${hhId}/categories/${categoryId}`
  try {
    const now = serverTimestamp()
    await updateDoc(doc(db, "households", hhId, "categories", categoryId), {
      deleted_at: now,
      updated_by: updatedBy,
      updated_at: now,
    })
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path)
  }
}

export async function listActiveTransactions(
  householdId: string,
  maxItems = DEFAULT_QUERY_LIMIT
): Promise<TransactionDoc[]> {
  const hhId = assertValidId(householdId, "household_id")
  const path = `households/${hhId}/transactions`
  try {
    const q = query(
      collection(db, "households", hhId, "transactions"),
      where("household_id", "==", hhId),
      where("deleted_at", "==", null),
      limit(Math.min(maxItems, 500))
    )
    const snap = await getDocs(q)
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<TransactionDoc, "id">),
    }))
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path)
  }
}

export async function createTransaction(params: {
  householdId: string
  createdByMemberId: string
  input: TransactionInput
}): Promise<string> {
  requireUid()
  const hhId = assertValidId(params.householdId, "household_id")
  const createdBy = assertValidId(params.createdByMemberId, "created_by")
  const txId = makeDocId("tx")
  const path = `households/${hhId}/transactions/${txId}`

  const validated = validateTransactionInput(params.input)

  try {
    const now = serverTimestamp()
    await setDoc(doc(db, "households", hhId, "transactions", txId), {
      household_id: hhId,
      ...validated,
      created_by: createdBy,
      updated_by: null,
      created_at: now,
      updated_at: now,
      deleted_at: null,
    })
    return txId
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path)
  }
}

export async function updateTransaction(params: {
  householdId: string
  transactionId: string
  updatedByMemberId: string
  input: TransactionInput
}): Promise<void> {
  requireUid()
  const hhId = assertValidId(params.householdId, "household_id")
  const txId = assertValidId(params.transactionId, "transaction_id")
  const updatedBy = assertValidId(params.updatedByMemberId, "updated_by")
  const path = `households/${hhId}/transactions/${txId}`

  const validated = validateTransactionInput(params.input)

  try {
    await updateDoc(doc(db, "households", hhId, "transactions", txId), {
      ...validated,
      updated_by: updatedBy,
      updated_at: serverTimestamp(),
    })
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path)
  }
}

export async function softDeleteTransaction(params: {
  householdId: string
  transactionId: string
  updatedByMemberId: string
}): Promise<void> {
  requireUid()
  const hhId = assertValidId(params.householdId, "household_id")
  const txId = assertValidId(params.transactionId, "transaction_id")
  const updatedBy = assertValidId(params.updatedByMemberId, "updated_by")
  const path = `households/${hhId}/transactions/${txId}`
  try {
    const now = serverTimestamp()
    await updateDoc(doc(db, "households", hhId, "transactions", txId), {
      deleted_at: now,
      updated_by: updatedBy,
      updated_at: now,
    })
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path)
  }
}
