import {CustomHttp} from "../tokens/custom-http";
import {Auth} from "../tokens/auth";
import config from "../tokens/config";


export class Login {
    readonly page: string ;
    readonly agreeElement: HTMLElement | null ;
    readonly buttonElement: HTMLElement|null;
    private fields : ({ valid: boolean; regex: RegExp; name: string; id: string; element: HTMLElement | null } )[] ;

    constructor(page) {


        this.page = page;
        this.agreeElement = null;
        this.buttonElement = null;

        const accessToken: string |null = localStorage.getItem(Auth.accessTokenKey);
        if ( accessToken) {
            location.href = '#/main';
            return;

        }

        this.fields = [
            {
                name: 'email',
                id:'email',
                element: null,
                regex: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                valid: false,
            },
            {
                name: 'password',
                id:'password',
                element: null,
                regex: /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z]{8,}$/,
                valid: false,
            }
        ];

        if (this.page === 'signup') {
            this.fields.unshift(
                {
                    name: 'name',
                    id: 'name',
                    element: null,
                    regex: /^([А-ЯA-Z]|[А-ЯA-Z][\x27а-яa-z]{1,}|[А-ЯA-Z][\x27а-яa-z]{1,}\-([А-ЯA-Z][\x27а-яa-z]{1,}|(оглы)|(кызы)))\040[А-ЯA-Z][\x27а-яa-z]{1,}(\040[А-ЯA-Z][\x27а-яa-z]{1,})?$/,
                    valid: false,
                },
                {
                    name: 'confirmPassword',
                    id:'confirm_password',
                    element: null,
                    regex: /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z]{8,}$/,
                    valid: false,
                }
            )
        }



        const that: this | any = this;
        this.fields.forEach( item => {
            item.element = document.getElementById(item.id);
            if (item.element) {
                item.element.onchange = function ():void {
                    that.validateField.call(that, item, this);

                }
            }
        });

        if (this.page === 'login') {
            this.agreeElement = document.getElementById('flexCheckDefault');
            if (this.agreeElement) {
                this.agreeElement.onchange = function ():void {
                    that.validateForm();
                };
            }
        }

        this.buttonElement = document.getElementById('button');
        if (this.buttonElement) {
            this.buttonElement.onclick = function (): void {
                that.processForm();
            };
        }


    };

    //---------------------//



    private validateField (field,element): void {
        if (!element.value || !element.value.match(field.regex)) {
            element.style.borderColor = 'red';
            element.nextElementSibling.style.display='block';
            field.valid = false;
        } else {
            element.style.borderColor = '#dee2e6';
            element.nextElementSibling.style.display='none';
            field.valid = true;
        }
        this.validateForm();
    };

    private validateForm () {
        const validForm:boolean = this.fields.every(item => item.valid);
        const isValid: boolean  =  this.agreeElement ? this.agreeElement.checked && validForm : validForm;
            console.log(isValid);
            if (isValid && this.buttonElement) {
                this.buttonElement.removeAttribute('disabled')
            } else {
                if (this.buttonElement) {
                    this.buttonElement.setAttribute('disabled', 'disabled')
                }
            }
            return isValid;
    };

    async processForm () :Promise<void> {
        if (this.validateForm()) {
            const email : string |undefined   = this.fields.find(item => item.name === 'email')?.element?.innerText;
            const password : string |undefined = this.fields.find(item => item.name === 'password')?.element?.innerText;



            if (this.page === 'signup') {
                const name : string | undefined =  this.fields.find(item => item.name === 'name')?.element?.innerText;
                console.log(name);
                console.log(email);
                console.log(password);
                try {
                    const result = await CustomHttp.request( config.host + '/signup', 'POST', {
                        name: name,
                        lastName: name,
                        email: email,
                        password: password,
                        passwordRepeat: password,
                    });
                    if (result) {
                        if (result.error || !result.user) {
                            console.log(result.message);
                        }
                    }
                } catch (error) {
                    return console.log ('Ошибка!  ' + error);
                }
            }


            try {
                const result = await CustomHttp.request( config.host + '/login', 'POST', {
                    email: email,
                    password: password,
                });
                if (result) {
                    if (!result.tokens.accessToken || !result.tokens.refreshToken
                        || !result.user.id|| ! result.user.name) {
                        console.log ('Ошибка в получении пользователя из базы!  ');
                    }

                    Auth.setTokens(result.tokens.accessToken, result.tokens.refreshToken);
                    Auth.setUserInfo({
                        fullName: result.user.name,
                        userId: result.user.id,
                        email: email,
                    })
                    location.href = '#/main';
                }
            } catch (error) {
                console.log ('Ошибка!  ' + error);
            }

        }
    };


}

