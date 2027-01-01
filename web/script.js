// ==========================================
//  CONNECTION TO SUPABASE (DO NOT CHANGE THIS PART)
// ==========================================

const supabaseUrl = "https://iqhaujafwxrqqceqmcmg.supabase.co" 
const supabaseKey = "sb_publishable_E2UvvFuMOEhtLPJ9QcgnFg_cErkVtJD"

const supabaseClient = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
)

console.log("Supabase connected!")


// ==========================================
//  GET HTML ELEMENTS
// ==========================================


const authSection = document.getElementById("authSection");
const dashboard = document.getElementById("dashboard");

const welcome = document.getElementById("welcome");

const signupBtn = document.getElementById("signupBtn");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const deadlineInput = document.getElementById("deadlineInput");
const urgencyInput = document.getElementById("urgencyInput");

let currentUser = null;



// ==========================================
//  SIGN UP
// ==========================================

signupBtn.addEventListener("click", async () => {
    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                display_name: name
                // Can add more user metadata here if needed
                // For example: age, address, etc.
            }
        }
    });
    

    if (error) {
        alert(error.message);
    } else {
        alert("Registration successful! Check your email if confirmation is required.");
    }

});

// ==========================================
//  LOGIN
// ==========================================


loginBtn.addEventListener("click", async () => {

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    const { data, error } =
        await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

    if (error) {
        alert(error.message);
    } else {
        alert("Login successful!");

        currentUser = data.user;

        showDashboard();
        loadTasks();
    }
    

});


function showDashboard() {
    const displayName = currentUser.user_metadata.display_name;
    authSection.hidden = true;
    dashboard.hidden = false;

    welcome.textContent =
        "Welcome, " + displayName;

}

//========================================================
// ADD TASK
//========================================================

addTaskBtn.addEventListener("click", async () => {

    const title = taskInput.value.trim();
    const deadline = deadlineInput.value;
    const urgency = urgencyInput.value;

    if (title === "") {
        alert("Please enter a task!");
        return;
    }

    if (deadline === "") {
        alert("Please select a deadline!");
        return;
    }

    const { error } = await supabaseClient
        .from("tasks")
        .insert({
            title: title,
            completed: false,
            user_id: currentUser.id,
            deadline: new Date(deadline).toISOString(),
            urgency: urgency
        });

    if (error) {
        alert(error.message);
    } else {

        taskInput.value = "";
        deadlineInput.value = "";
        urgencyInput.value = "Medium";

        loadTasks();
    }

});


// ==================================================
// LOAD TASK
// ==================================================
async function loadTasks() {

    const { data, error } = await supabaseClient
        .from("tasks")
        .select("*")
        .order("id", { ascending: false });

    if (error) {
        alert(error.message);
        return;
    }

    taskList.innerHTML = "";

    data.forEach(task => {

        const li = document.createElement("li");

        // 1. create checkbox
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        // 2. Create task title
        const title = document.createElement("span");

        title.textContent = " " + task.title + " ";
        title.style.cursor = "pointer";


        // Display task creation time
        const createdAt = document.createElement("p");

        createdAt.textContent =
        "Created: " +
        new Date(task.created_at).toLocaleString();

        // Display deadline
        const deadline = document.createElement("p");

        deadline.textContent =
            "Deadline: " +
            new Date(task.deadline).toLocaleString();

        // Display urgency
        const urgency = document.createElement("p");

        urgency.textContent =
            "Urgency: " + task.urgency;


        // Click title to edit
        title.addEventListener("click", () => {

            const input = document.createElement("input");

            input.type = "text";
            input.value = task.title;

            let isSaving = false;

            // Replace title with input
            li.replaceChild(input, title);

            input.focus();

            // save function
            async function saveTitle() {

                if (isSaving) return;

                const newTitle = input.value.trim();

                if (newTitle === "") {
                    alert("Task title cannot be empty!");
                    input.focus();
                    return;
                }

                isSaving = true;

                const { error } = await supabaseClient
                    .from("tasks")
                    .update({
                        title: newTitle
                    })
                    .eq("id", task.id);

                if (error) {
                    alert(error.message);
                }

                loadTasks();

            }

            // press enter to save
            input.addEventListener("keydown", (event) => {

                if (event.key === "Enter") {
                    event.preventDefault();
                    saveTitle();
                }

                // press escape to cancel
                if (event.key === "Escape") {
                    isSaving = true;
                    loadTasks();
                }

            });

            // click outside to save
            input.addEventListener("blur", saveTitle);

        });

        // 3. CHECKBOX EVENT
        checkbox.addEventListener("change", () => {
            updateTask(task.id, checkbox.checked);
        });

        // 4. CREATE DELETE BUTTON
        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            deleteTask(task.id);
        });

        // 5. ADD ELEMENTS TO LIST
        li.appendChild(checkbox);
        li.appendChild(title);
        li.appendChild(createdAt);
        li.appendChild(deadline);
        li.appendChild(urgency);
        li.appendChild(deleteBtn);

        taskList.appendChild(li);

    });

}

//=========================================================
// UPDATE TASK
//=========================================================
async function updateTask(taskId, completed) {

    const { error } = await supabaseClient
        .from("tasks")
        .update({
            completed: completed
        })
        .eq("id", taskId);

    if (error) {
        alert(error.message);
    } else {
        loadTasks();
    }

}


//============================================================
// DELETE TASK
//==============================================================
async function deleteTask(taskId) {

    const { error } = await supabaseClient
        .from("tasks")
        .delete()
        .eq("id", taskId); //delete a row in supabase in accordance with task id

    if (error) {
        alert(error.message);
    } else {
        loadTasks();
    }

}


//==========================================================
//LOGOUT FUNCTION 
//===========================================================
logoutBtn.addEventListener("click", async () => {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
    } else {
        currentUser = null;

        dashboard.hidden = true;
        authSection.hidden = false;

        taskList.innerHTML = "";
        alert("You have logged out!");
    }

});


//==============================================================
// SAVE CURRENT PAGE (DO NOT CHANGE THIS PART)
//================================================================

// update the currentUser variable whenever the authentication state changes
//Fungsi yang ngebuat meski user keluar dari page, loginnya tetep kesimpen.
//Jadi user langsung bisa ngeliat halaman tasknya
supabaseClient.auth.onAuthStateChange((event, session) => {

    currentUser = session?.user ?? null;

    if (currentUser) {

        showDashboard();

        // Load tasks after the authentication callback
        setTimeout(() => {
            loadTasks();
        }, 0);

    } else {

        dashboard.hidden = true;
        authSection.hidden = false;

        taskList.innerHTML = "";

    }

});
